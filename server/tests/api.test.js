import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";

import app from "../app.js";
import { env } from "../config/env.js";
import User from "../models/User.js";
import Inquiry from "../models/Inquiry.js";
import InternalNote from "../models/InternalNote.js";
import FollowUp from "../models/FollowUp.js";
import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import SavedView from "../models/SavedView.js";
import {
  REQUIRED_CONFIRM_TOKEN,
  resetInquiryData,
} from "../services/resetService.js";

let mongoServer;
let superAdminAgent;
let salesRepAgent;
let salesRepId;
let createdInquiryId;
let followUpId;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const adminHash = await User.hashPassword("SuperSecure123!");
  await User.create({
    name: "Root Super Admin",
    email: "super@flowcrm.test",
    passwordHash: adminHash,
    role: "super_admin",
    title: "Head of Operations",
    isActive: true,
  });

  superAdminAgent = request.agent(app);
  salesRepAgent = request.agent(app);
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("FlowCRM Full-Stack API Integration Tests", () => {
  it("GET /api/health returns connected status", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, "connected");
  });

  it("blocks unauthenticated access to protected CRM routes", async () => {
    const res = await request(app).get("/api/inquiries");
    assert.equal(res.status, 401);

    const legacyGet = await request(app).get("/api/inquiry");
    assert.equal(legacyGet.status, 401);

    const analyticsRes = await request(app).get("/api/analytics/overview");
    assert.equal(analyticsRes.status, 401);
  });

  it("rejects invalid inquiry payload and honeypot spam submissions", async () => {
    const invalidRes = await request(app)
      .post("/api/inquiry")
      .send({ fullName: "A", email: "bad-email" });
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.success, false);

    const spamRes = await request(app)
      .post("/api/inquiry")
      .send({
        fullName: "Bot User",
        companyName: "Spam Corp",
        email: "bot@spam.com",
        phone: "+15551234567",
        country: "United States",
        industry: "Technology",
        companySize: "11–50 Employees",
        message: "Automated spam payload test message here.",
        website: "https://spam-link.example",
      });
    assert.equal(spamRes.status, 400);
  });

  it("accepts valid public inquiry, assigns referenceId, calculates lead score, and prevents rapid duplicate clicks", async () => {
    const payload = {
      fullName: "Priya Nair",
      companyName: "=cmd|' /C calc'!A0 Acme Corp",
      email: "priya.nair@acmecorp.io",
      phone: "+91 9876543210",
      country: "India",
      industry: "SaaS & Software",
      companySize: "201–1000 Employees",
      message:
        "We are evaluating FlowCRM for our 45-seat enterprise sales pipeline and need pricing and SSO onboarding details.",
      source: "Organic Search",
      consentAccepted: true,
    };

    const res = await request(app).post("/api/inquiry").send(payload);
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.referenceId.startsWith("INQ-"));
    // Public response must not leak internal score breakdowns
    assert.equal(res.body.data.scoreBreakdown, undefined);
    createdInquiryId = res.body.data._id;

    // Duplicate click within 60 seconds returns existing reference cleanly
    const dupRes = await request(app).post("/api/inquiry").send(payload);
    assert.equal(dupRes.status, 200);
    assert.equal(dupRes.body.duplicatePrevented, true);
    assert.equal(dupRes.body.data.referenceId, res.body.data.referenceId);

    const count = await Inquiry.countDocuments();
    assert.equal(count, 1);
  });

  it("authenticates Super Admin via HttpOnly cookie and enforces password validation", async () => {
    const badLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "super@flowcrm.test", password: "WrongPassword" });
    assert.equal(badLogin.status, 401);

    const loginRes = await superAdminAgent
      .post("/api/auth/login")
      .send({ email: "super@flowcrm.test", password: "SuperSecure123!" });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.data.user.role, "super_admin");
    assert.ok(
      loginRes.headers["set-cookie"]?.some((c) =>
        c.startsWith("flowcrm_token=") && c.includes("HttpOnly"),
      ),
    );
  });

  it("creates a Sales Rep user and enforces RBAC boundaries", async () => {
    const createRep = await superAdminAgent.post("/api/users").send({
      name: "Alex Rivera",
      email: "alex@flowcrm.test",
      password: "RepPassword123!",
      role: "sales_rep",
      title: "Account Executive",
    });
    assert.equal(createRep.status, 201);
    salesRepId = createRep.body.data._id;

    const repLogin = await salesRepAgent
      .post("/api/auth/login")
      .send({ email: "alex@flowcrm.test", password: "RepPassword123!" });
    assert.equal(repLogin.status, 200);

    // Sales rep cannot access activity logs or user creation
    const logsAttempt = await salesRepAgent.get("/api/activity-logs");
    assert.equal(logsAttempt.status, 403);

    const createUserAttempt = await salesRepAgent.post("/api/users").send({
      name: "Unauth",
      email: "u@test.com",
      password: "Password123!",
    });
    assert.equal(createUserAttempt.status, 403);

    // Sales rep cannot view unassigned inquiry
    const listBeforeAssign = await salesRepAgent.get("/api/inquiries");
    assert.equal(listBeforeAssign.status, 200);
    assert.equal(listBeforeAssign.body.data.length, 0);

    const directGetDenied = await salesRepAgent.get(
      `/api/inquiries/${createdInquiryId}`,
    );
    assert.equal(directGetDenied.status, 403);
  });

  it("supports search, filtering, sorting, pagination, assignment, status, notes, follow-ups, and timeline", async () => {
    // Super Admin queries inquiries
    const listRes = await superAdminAgent.get(
      "/api/inquiries?search=priya&country=India&sortBy=score_desc&page=1&limit=10",
    );
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
    assert.ok(listRes.body.data[0].leadScore >= 70);
    assert.equal(listRes.body.data[0].priority, "High");

    // Assign lead to Sales Rep
    const assignRes = await superAdminAgent
      .patch(`/api/inquiries/${createdInquiryId}/assign`)
      .send({ assignedTo: salesRepId });
    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.body.data.assignedTo._id, salesRepId);

    // Now Sales Rep can view the lead, update status, and add a note
    const repDetail = await salesRepAgent.get(
      `/api/inquiries/${createdInquiryId}`,
    );
    assert.equal(repDetail.status, 200);

    const statusRes = await salesRepAgent
      .patch(`/api/inquiries/${createdInquiryId}/status`)
      .send({ status: "Qualified" });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.status, "Qualified");

    const noteRes = await salesRepAgent
      .post(`/api/notes/inquiry/${createdInquiryId}`)
      .send({ content: "Confirmed 45 seats and SSO requirement on discovery call." });
    assert.equal(noteRes.status, 201);

    // Schedule and complete a follow-up
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const followUpRes = await salesRepAgent.post("/api/follow-ups").send({
      inquiryId: createdInquiryId,
      title: "Send enterprise proposal",
      type: "Proposal Review",
      scheduledAt: futureDate,
      note: "Include annual discount tier",
    });
    assert.equal(followUpRes.status, 201);
    followUpId = followUpRes.body.data._id;

    const completeRes = await salesRepAgent
      .patch(`/api/follow-ups/${followUpId}/complete`)
      .send({ completionNotes: "Proposal sent to CTO" });
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.data.status, "completed");

    // Verify timeline recorded events
    const timelineRes = await superAdminAgent.get(
      `/api/inquiries/${createdInquiryId}`,
    );
    assert.equal(timelineRes.status, 200);
    assert.ok(timelineRes.body.data.activity.length >= 4);
    assert.equal(timelineRes.body.data.notes.length, 1);
    assert.equal(timelineRes.body.data.followUps.length, 1);
  });

  it("computes real MongoDB aggregation analytics and exports formula-safe CSV", async () => {
    const analyticsRes = await superAdminAgent.get(
      "/api/analytics/overview?dateRange=30d",
    );
    assert.equal(analyticsRes.status, 200);
    assert.equal(analyticsRes.body.data.kpis.totalInquiries, 1);
    assert.equal(analyticsRes.body.data.kpis.qualifiedLeads, 1);
    assert.ok(analyticsRes.body.data.charts.byCountry.length >= 1);

    const exportRes = await superAdminAgent.get("/api/inquiries/export");
    assert.equal(exportRes.status, 200);
    assert.match(exportRes.headers["content-type"], /text\/csv/);
    // Verify formula injection prefix "'" is applied to "=cmd|..."
    assert.ok(exportRes.text.includes("'=cmd|' /C calc'!A0 Acme Corp"));
    // Verify internal notes are NOT included in CSV export
    assert.ok(!exportRes.text.includes("Confirmed 45 seats"));
  });

  it("enforces Super Admin permission for deletion and supports archive/restore", async () => {
    const archiveRes = await superAdminAgent.patch(
      `/api/inquiries/${createdInquiryId}/archive`,
    );
    assert.equal(archiveRes.status, 200);
    assert.equal(archiveRes.body.data.isArchived, true);

    const restoreRes = await superAdminAgent.patch(
      `/api/inquiries/${createdInquiryId}/restore`,
    );
    assert.equal(restoreRes.status, 200);
    assert.equal(restoreRes.body.data.isArchived, false);
    assert.equal(restoreRes.body.data.status, "Qualified");

    // Sales rep cannot delete
    const repDelete = await salesRepAgent.delete(
      `/api/inquiries/${createdInquiryId}`,
    );
    assert.equal(repDelete.status, 403);

    // Super Admin can permanently delete
    const adminDelete = await superAdminAgent.delete(
      `/api/inquiries/${createdInquiryId}`,
    );
    assert.equal(adminDelete.status, 200);
  });

  it("handles empty database analytics, pagination, search, and Kanban without errors", async () => {
    const emptyAnalytics = await superAdminAgent.get(
      "/api/analytics/overview?dateRange=today&tzOffset=-330",
    );
    assert.equal(emptyAnalytics.status, 200);
    assert.equal(emptyAnalytics.body.data.kpis.totalInquiries, 0);
    assert.equal(emptyAnalytics.body.data.kpis.uniqueCountries, 0);
    assert.equal(emptyAnalytics.body.data.kpis.uniqueIndustries, 0);
    assert.equal(emptyAnalytics.body.data.kpis.conversionRate, 0);
    assert.equal(emptyAnalytics.body.data.kpis.avgResponseHours, null);
    assert.deepEqual(emptyAnalytics.body.data.charts.trendsOverTime, []);

    const emptyList = await superAdminAgent.get(
      "/api/inquiries?search=anything&page=1&limit=10",
    );
    assert.equal(emptyList.status, 200);
    assert.equal(emptyList.body.data.length, 0);
    assert.equal(emptyList.body.pagination.total, 0);
  });

  it("prevents horizontal privilege escalation between Sales Reps and enforces Admin vs Super Admin boundaries", async () => {
    // Create Admin and second Sales Rep (Rep B)
    const adminCreate = await superAdminAgent.post("/api/users").send({
      name: "CRM Admin",
      email: "admin@flowcrm.test",
      password: "AdminPassword123!",
      role: "admin",
    });
    assert.equal(adminCreate.status, 201);

    const repBCreate = await superAdminAgent.post("/api/users").send({
      name: "Rep Beta",
      email: "repb@flowcrm.test",
      password: "RepBPassword123!",
      role: "sales_rep",
    });
    assert.equal(repBCreate.status, 201);
    const repBId = repBCreate.body.data._id;

    const adminAgent = request.agent(app);
    await adminAgent
      .post("/api/auth/login")
      .send({ email: "admin@flowcrm.test", password: "AdminPassword123!" });

    const repBAgent = request.agent(app);
    await repBAgent
      .post("/api/auth/login")
      .send({ email: "repb@flowcrm.test", password: "RepBPassword123!" });

    // Create two new inquiries
    const inq1Res = await request(app).post("/api/inquiry").send({
      fullName: "Lead One",
      companyName: "Company One",
      email: "lead1@companyone.com",
      phone: "+1 415 555 0101",
      country: "United States",
      industry: "Technology",
      companySize: "51–200 Employees",
      message: "Interested in annual enterprise seats for our team.",
    });
    const inq1Id = inq1Res.body.data._id;

    const inq2Res = await request(app).post("/api/inquiry").send({
      fullName: "Lead Two",
      companyName: "Company Two",
      email: "lead2@companytwo.com",
      phone: "+44 20 7946 0958",
      country: "United Kingdom",
      industry: "Finance & FinTech",
      companySize: "201–1000 Employees",
      message: "Need CRM pipeline demo for our London sales pod.",
    });
    const inq2Id = inq2Res.body.data._id;

    // Assign Lead 1 to Rep A, Lead 2 to Rep B
    await adminAgent
      .patch(`/api/inquiries/${inq1Id}/assign`)
      .send({ assignedTo: salesRepId });
    await adminAgent
      .patch(`/api/inquiries/${inq2Id}/assign`)
      .send({ assignedTo: repBId });

    // Rep A adds a note on Lead 1
    const noteRes = await salesRepAgent
      .post(`/api/notes/inquiry/${inq1Id}`)
      .send({ content: "Rep A private discovery note." });
    assert.equal(noteRes.status, 201);
    const noteId = noteRes.body.data._id;

    // Admin schedules an overdue follow-up for Rep B on Lead 2
    const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const fuRes = await adminAgent.post("/api/follow-ups").send({
      inquiryId: inq2Id,
      assignedTo: repBId,
      title: "Overdue Call",
      type: "Call",
      scheduledAt: pastDate,
    });
    assert.equal(fuRes.status, 201);
    const repBFuId = fuRes.body.data._id;

    // Rep A tries to access Lead 2 directly, edit status, add note, export by ID, or complete Rep B's follow-up
    assert.equal((await salesRepAgent.get(`/api/inquiries/${inq2Id}`)).status, 403);
    assert.equal(
      (
        await salesRepAgent
          .patch(`/api/inquiries/${inq2Id}/status`)
          .send({ status: "Converted" })
      ).status,
      403,
    );
    assert.equal(
      (
        await salesRepAgent
          .post(`/api/notes/inquiry/${inq2Id}`)
          .send({ content: "Sneaky note" })
      ).status,
      403,
    );
    assert.equal(
      (await salesRepAgent.patch(`/api/follow-ups/${repBFuId}/complete`)).status,
      403,
    );
    assert.equal((await salesRepAgent.delete(`/api/follow-ups/${repBFuId}`)).status, 403);

    // Rep A CSV export passing Rep B's ID must NOT include Company Two
    const repAExport = await salesRepAgent.get(
      `/api/inquiries/export?ids=${inq1Id},${inq2Id}`,
    );
    assert.equal(repAExport.status, 200);
    assert.ok(repAExport.text.includes("Company One"));
    assert.ok(!repAExport.text.includes("Company Two"));

    // Rep A tries to self-elevate role via /api/auth/profile
    const selfElevate = await salesRepAgent
      .patch("/api/auth/profile")
      .send({ name: "Rep A", role: "super_admin" });
    assert.equal(selfElevate.status, 200);
    assert.equal(selfElevate.body.data.role, "sales_rep");

    // Reassign Lead 1 from Rep A to Rep B -> Rep A can no longer edit/delete their old note on Lead 1
    await adminAgent
      .patch(`/api/inquiries/${inq1Id}/assign`)
      .send({ assignedTo: repBId });
    assert.equal(
      (
        await salesRepAgent
          .patch(`/api/notes/${noteId}`)
          .send({ content: "Tampered after reassignment" })
      ).status,
      403,
    );
    assert.equal((await salesRepAgent.delete(`/api/notes/${noteId}`)).status, 403);

    // Admin cannot create users or permanently delete inquiries
    assert.equal(
      (
        await adminAgent.post("/api/users").send({
          name: "Blocked",
          email: "b@flowcrm.test",
          password: "Password123!",
        })
      ).status,
      403,
    );
    assert.equal((await adminAgent.delete(`/api/inquiries/${inq1Id}`)).status, 403);

    // Rep B fetching notifications triggers exactly one overdue reminder notification
    const notif1 = await repBAgent.get("/api/notifications");
    assert.equal(notif1.status, 200);
    const overdueNotifs1 = notif1.body.data.filter(
      (n) => n.type === "follow_up_overdue",
    );
    assert.equal(overdueNotifs1.length, 1);

    const notif2 = await repBAgent.get("/api/notifications");
    const overdueNotifs2 = notif2.body.data.filter(
      (n) => n.type === "follow_up_overdue",
    );
    assert.equal(overdueNotifs2.length, 1);

    // Verify analytics uniqueCountries / uniqueIndustries
    const analytics = await superAdminAgent.get(
      "/api/analytics/overview?dateRange=30d",
    );
    assert.equal(analytics.body.data.kpis.totalInquiries, 2);
    assert.equal(analytics.body.data.kpis.uniqueCountries, 2);
    assert.equal(analytics.body.data.kpis.uniqueIndustries, 2);
  });

  it("rejects invalid ObjectIds, NoSQL query/body injection, oversized payloads, CORS/CSRF violations, and expired/tampered JWTs", async () => {
    // Invalid ObjectId
    const badId = await superAdminAgent.get("/api/inquiries/not-a-valid-id");
    assert.equal(badId.status, 400);

    // NoSQL operator injection in body
    const nosqlBody = await request(app).post("/api/auth/login").send({
      email: { $ne: "" },
      password: { $gt: "" },
    });
    assert.equal(nosqlBody.status, 400);

    // NoSQL query object injection attempt
    const nosqlQuery = await superAdminAgent.get(
      "/api/inquiries?status[$ne]=New&search[$regex]=.*",
    );
    assert.equal(nosqlQuery.status, 200);

    // Oversized body (> 256kb)
    const hugeRes = await request(app)
      .post("/api/inquiry")
      .send({ message: "a".repeat(300 * 1024) });
    assert.equal(hugeRes.status, 413);

    // Disallowed CORS origin
    const corsRes = await request(app)
      .get("/api/health")
      .set("Origin", "https://evil-attacker.example");
    assert.equal(corsRes.status, 403);

    // Disallowed Origin on state-changing request (CSRF check)
    const csrfRes = await superAdminAgent
      .post("/api/saved-views")
      .set("Origin", "https://evil-attacker.example")
      .send({ name: "Hijack" });
    assert.equal(csrfRes.status, 403);

    // Expired JWT token
    const adminUser = await User.findOne({ email: "super@flowcrm.test" });
    const expiredToken = jwt.sign(
      { sub: adminUser._id.toString(), role: "super_admin" },
      env.jwtSecret,
      { expiresIn: -10 },
    );
    const expiredRes = await request(app)
      .get("/api/auth/me")
      .set("Cookie", `${env.cookieName}=${expiredToken}`);
    assert.equal(expiredRes.status, 401);

    // Tampered JWT token
    const tamperedRes = await request(app)
      .get("/api/auth/me")
      .set("Cookie", `${env.cookieName}=invalid.jwt.token`);
    assert.equal(tamperedRes.status, 401);

    // Logout clears cookie even with expired token
    const logoutRes = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", `${env.cookieName}=${expiredToken}`);
    assert.equal(logoutRes.status, 200);
    assert.ok(
      logoutRes.headers["set-cookie"]?.some(
        (c) => c.startsWith(`${env.cookieName}=;`) && c.includes("HttpOnly"),
      ),
    );
  });

  it("performs controlled fresh-launch database cleanup only with explicit confirmation while preserving users and saved views", async () => {
    await SavedView.create({
      user: (await User.findOne({ email: "super@flowcrm.test" }))._id,
      name: "Keep My Saved View",
      filters: { status: "New" },
    });

    const dbName = mongoose.connection.db.databaseName;

    // Must refuse without confirmation token
    await assert.rejects(
      () =>
        resetInquiryData({
          confirmToken: "WRONG",
          expectedDbName: dbName,
        }),
      /Explicit confirmation required/,
    );

    // Must refuse with mismatched database name
    await assert.rejects(
      () =>
        resetInquiryData({
          confirmToken: REQUIRED_CONFIRM_TOKEN,
          expectedDbName: "wrong_db_name",
        }),
      /Target database verification failed/,
    );

    const summary = await resetInquiryData({
      confirmToken: REQUIRED_CONFIRM_TOKEN,
      expectedDbName: dbName,
    });

    assert.ok(summary.deleted.inquiries >= 2);
    assert.equal(await Inquiry.countDocuments(), 0);
    assert.equal(await InternalNote.countDocuments(), 0);
    assert.equal(await FollowUp.countDocuments(), 0);
    assert.equal(await Notification.countDocuments(), 0);
    assert.equal(
      await ActivityLog.countDocuments({
        entityType: { $in: ["inquiry", "note", "follow_up"] },
      }),
      0,
    );
    // Users and SavedViews MUST be preserved
    assert.equal(summary.preservedUsersAfter, 4);
    assert.equal(await SavedView.countDocuments(), 1);
  });
});

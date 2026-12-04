import Inquiry from "../models/Inquiry.js";
import FollowUp from "../models/FollowUp.js";
import ActivityLog from "../models/ActivityLog.js";
import asyncHandler from "../utils/asyncHandler.js";
import { asQueryString } from "../utils/validators.js";

const parseTimezoneOffset = (rawOffset) => {
  const num = Number(rawOffset);
  if (Number.isNaN(num) || num < -840 || num > 840) return 0;
  return Math.trunc(num);
};

const formatMongoTimezone = (offsetMinutes) => {
  if (!offsetMinutes) return "UTC";
  // JS getTimezoneOffset() is UTC - Local (e.g. IST +05:30 is -330)
  const localMinutes = -offsetMinutes;
  const sign = localMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(localMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `${sign}${hh}:${mm}`;
};

const resolveDateWindow = (dateRange = "30d", dateFrom, dateTo, tzOffset = 0) => {
  const now = new Date();
  let start = null;
  let end = null;

  if (dateRange === "today") {
    // Compute local midnight using client's timezone offset (minutes = UTC - Local)
    const localNow = new Date(now.getTime() - tzOffset * 60000);
    localNow.setUTCHours(0, 0, 0, 0);
    start = new Date(localNow.getTime() + tzOffset * 60000);
  } else if (dateRange === "7d") {
    start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (dateRange === "30d") {
    start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (dateRange === "90d") {
    start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  } else if (dateRange === "year") {
    const localNow = new Date(now.getTime() - tzOffset * 60000);
    localNow.setUTCMonth(0, 1);
    localNow.setUTCHours(0, 0, 0, 0);
    start = new Date(localNow.getTime() + tzOffset * 60000);
  } else if (dateRange === "custom") {
    if (dateFrom) {
      const f = new Date(dateFrom);
      if (!Number.isNaN(f.getTime())) start = f;
    }
    if (dateTo) {
      const t = new Date(dateTo);
      if (!Number.isNaN(t.getTime())) {
        t.setUTCHours(23, 59, 59, 999);
        end = t;
      }
    }
  }

  if (start && end && start > end) {
    [start, end] = [end, start];
  }

  if (!start && !end) return null;
  return {
    ...(start ? { $gte: start } : {}),
    ...(end ? { $lte: end } : {}),
  };
};

const FUNNEL_STAGES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Converted",
];

// GET /api/analytics/overview & GET /api/dashboard/overview
export const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const dateRange = asQueryString(req.query.dateRange) || "30d";
  const dateFrom = asQueryString(req.query.dateFrom);
  const dateTo = asQueryString(req.query.dateTo);
  const tzOffset = parseTimezoneOffset(asQueryString(req.query.tzOffset));
  const mongoTz = formatMongoTimezone(tzOffset);

  const createdRange = resolveDateWindow(dateRange, dateFrom, dateTo, tzOffset);

  const baseMatch = { isArchived: { $ne: true } };
  if (req.user.role === "sales_rep") {
    baseMatch.assignedTo = req.user._id;
  }
  if (createdRange) {
    baseMatch.createdAt = createdRange;
  }

  const followUpScope =
    req.user.role === "sales_rep" ? { assignedTo: req.user._id } : {};

  const now = new Date();

  const [
    aggResult,
    overdueFollowUps,
    pendingFollowUps,
    upcomingFollowUps,
    recentActivity,
  ] = await Promise.all([
    Inquiry.aggregate([
      { $match: baseMatch },
      {
        $addFields: {
          effectiveStatus: { $ifNull: ["$status", "New"] },
          effectiveScore: { $ifNull: ["$leadScore", 50] },
          effectiveSource: { $ifNull: ["$source", "Direct"] },
          effectiveCountry: {
            $cond: [
              { $or: [{ $eq: ["$country", null] }, { $eq: ["$country", ""] }] },
              "Unknown",
              "$country",
            ],
          },
          effectiveIndustry: {
            $cond: [
              { $or: [{ $eq: ["$industry", null] }, { $eq: ["$industry", ""] }] },
              "Unknown",
              "$industry",
            ],
          },
          effectiveSize: {
            $cond: [
              { $or: [{ $eq: ["$companySize", null] }, { $eq: ["$companySize", ""] }] },
              "Unknown",
              "$companySize",
            ],
          },
        },
      },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalInquiries: { $sum: 1 },
                countriesSet: { $addToSet: "$effectiveCountry" },
                industriesSet: { $addToSet: "$effectiveIndustry" },
                newInquiries: {
                  $sum: {
                    $cond: [{ $eq: ["$effectiveStatus", "New"] }, 1, 0],
                  },
                },
                contactedInquiries: {
                  $sum: {
                    $cond: [{ $eq: ["$effectiveStatus", "Contacted"] }, 1, 0],
                  },
                },
                qualifiedLeads: {
                  $sum: {
                    $cond: [{ $eq: ["$effectiveStatus", "Qualified"] }, 1, 0],
                  },
                },
                proposalSent: {
                  $sum: {
                    $cond: [
                      { $eq: ["$effectiveStatus", "Proposal Sent"] },
                      1,
                      0,
                    ],
                  },
                },
                negotiation: {
                  $sum: {
                    $cond: [
                      { $eq: ["$effectiveStatus", "Negotiation"] },
                      1,
                      0,
                    ],
                  },
                },
                convertedLeads: {
                  $sum: {
                    $cond: [{ $eq: ["$effectiveStatus", "Converted"] }, 1, 0],
                  },
                },
                lostLeads: {
                  $sum: {
                    $cond: [{ $eq: ["$effectiveStatus", "Lost"] }, 1, 0],
                  },
                },
                unassignedLeads: {
                  $sum: {
                    $cond: [
                      {
                        $or: [
                          { $eq: ["$assignedTo", null] },
                          { $not: ["$assignedTo"] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
                avgLeadScore: { $avg: "$effectiveScore" },
                unrespondedLeads: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$effectiveStatus", "New"] },
                          { $eq: [{ $ifNull: ["$firstRespondedAt", null] }, null] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
            {
              $project: {
                totalInquiries: 1,
                uniqueCountries: { $size: "$countriesSet" },
                uniqueIndustries: { $size: "$industriesSet" },
                newInquiries: 1,
                contactedInquiries: 1,
                qualifiedLeads: 1,
                proposalSent: 1,
                negotiation: 1,
                convertedLeads: 1,
                lostLeads: 1,
                unassignedLeads: 1,
                avgLeadScore: 1,
                unrespondedLeads: 1,
              },
            },
          ],
          responseTimes: [
            {
              $match: {
                firstRespondedAt: { $ne: null },
                createdAt: { $type: "date" },
              },
            },
            {
              $project: {
                responseHours: {
                  $max: [
                    0,
                    {
                      $divide: [
                        { $subtract: ["$firstRespondedAt", "$createdAt"] },
                        1000 * 60 * 60,
                      ],
                    },
                  ],
                },
              },
            },
            {
              $group: {
                _id: null,
                avgResponseHours: { $avg: "$responseHours" },
                respondedCount: { $sum: 1 },
              },
            },
          ],
          trendsOverTime: [
            { $match: { createdAt: { $type: "date" } } },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: mongoTz,
                  },
                },
                inquiries: { $sum: 1 },
                converted: {
                  $sum: {
                    $cond: [{ $eq: ["$effectiveStatus", "Converted"] }, 1, 0],
                  },
                },
              },
            },
            { $sort: { _id: 1 } },
            {
              $project: {
                _id: 0,
                date: "$_id",
                inquiries: 1,
                converted: 1,
              },
            },
          ],
          byCountry: [
            { $group: { _id: "$effectiveCountry", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
            { $limit: 10 },
            { $project: { _id: 0, name: "$_id", value: "$count" } },
          ],
          byIndustry: [
            { $group: { _id: "$effectiveIndustry", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
            { $limit: 10 },
            { $project: { _id: 0, name: "$_id", value: "$count" } },
          ],
          byCompanySize: [
            { $group: { _id: "$effectiveSize", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $project: { _id: 0, name: "$_id", value: "$count" } },
          ],
          byStatus: [
            { $group: { _id: "$effectiveStatus", count: { $sum: 1 } } },
            { $project: { _id: 0, name: "$_id", value: "$count" } },
          ],
          bySource: [
            { $group: { _id: "$effectiveSource", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $project: { _id: 0, name: "$_id", value: "$count" } },
          ],
        },
      },
    ]),
    FollowUp.countDocuments({
      ...followUpScope,
      status: "pending",
      scheduledAt: { $lt: now },
    }),
    FollowUp.countDocuments({
      ...followUpScope,
      status: "pending",
    }),
    FollowUp.find({
      ...followUpScope,
      status: "pending",
    })
      .populate("inquiry", "referenceId fullName companyName status")
      .populate("assignedTo", "name")
      .sort({ scheduledAt: 1 })
      .limit(6)
      .lean(),
    ActivityLog.find(
      req.user.role === "sales_rep" ? { actor: req.user._id } : {},
    )
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const facet = aggResult[0] || {};
  const s = facet.summary?.[0] || {
    totalInquiries: 0,
    uniqueCountries: 0,
    uniqueIndustries: 0,
    newInquiries: 0,
    contactedInquiries: 0,
    qualifiedLeads: 0,
    proposalSent: 0,
    negotiation: 0,
    convertedLeads: 0,
    lostLeads: 0,
    unassignedLeads: 0,
    avgLeadScore: 0,
    unrespondedLeads: 0,
  };

  const conversionRate =
    s.totalInquiries > 0
      ? Number(((s.convertedLeads / s.totalInquiries) * 100).toFixed(1))
      : 0;

  const rt = facet.responseTimes?.[0];

  const statusMap = new Map(
    (facet.byStatus || []).map((item) => [item.name, item.value]),
  );

  const funnel = FUNNEL_STAGES.map((stage) => ({
    stage,
    count: statusMap.get(stage) || 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      kpis: {
        totalInquiries: s.totalInquiries,
        uniqueCountries: s.uniqueCountries,
        uniqueIndustries: s.uniqueIndustries,
        newInquiries: s.newInquiries,
        contactedInquiries: s.contactedInquiries,
        qualifiedLeads: s.qualifiedLeads,
        convertedLeads: s.convertedLeads,
        unassignedLeads: s.unassignedLeads,
        overdueFollowUps,
        pendingFollowUps,
        conversionRate,
        avgLeadScore: Math.round(s.avgLeadScore || 0),
        unrespondedLeads: s.unrespondedLeads,
        avgResponseHours:
          rt && rt.respondedCount > 0
            ? Number(rt.avgResponseHours.toFixed(1))
            : null,
      },
      charts: {
        trendsOverTime: facet.trendsOverTime || [],
        byCountry: facet.byCountry || [],
        byIndustry: facet.byIndustry || [],
        byCompanySize: facet.byCompanySize || [],
        byStatus: facet.byStatus || [],
        bySource: facet.bySource || [],
        funnel,
      },
      upcomingFollowUps,
      recentActivity,
    },
  });
});

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";
import { submitInquiry } from "../api/inquiryApi";
import { getApiErrorMessage } from "../api/client";
import { COUNTRIES, getCountryByName } from "../data/countries";
import { COMPANY_SIZES, INDUSTRIES } from "../data/crmConstants";
import { useToast } from "../context/ToastContext";

const INITIAL_FORM = {
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  country: "",
  industry: "",
  companySize: "",
  message: "",
  consentAccepted: true,
  website: "", // Honeypot trap
};

const detectSourceInfo = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || "";
    const utmMedium = params.get("utm_medium") || "";
    const utmCampaign = params.get("utm_campaign") || "";

    let source = "Direct";
    if (utmCampaign || utmMedium.toLowerCase().includes("cpc")) {
      source = "Campaign";
    } else if (utmSource) {
      const s = utmSource.toLowerCase();
      if (s.includes("google") || s.includes("bing")) source = "Organic Search";
      else if (["linkedin", "twitter", "x", "facebook", "instagram"].some((k) => s.includes(k)))
        source = "Social Media";
      else source = "Referral";
    } else if (document.referrer) {
      const ref = document.referrer.toLowerCase();
      if (ref.includes("google.") || ref.includes("bing.") || ref.includes("duckduckgo."))
        source = "Organic Search";
      else if (ref.includes("linkedin.") || ref.includes("twitter.") || ref.includes("t.co"))
        source = "Social Media";
      else if (!ref.includes(window.location.hostname))
        source = "Referral";
    }

    return {
      source,
      utmParams: {
        source: utmSource.slice(0, 80),
        medium: utmMedium.slice(0, 80),
        campaign: utmCampaign.slice(0, 120),
      },
    };
  } catch {
    return { source: "Direct", utmParams: { source: "", medium: "", campaign: "" } };
  }
};

const ContactSection = ({ selectedPlan = "" }) => {
  const toast = useToast();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Searchable country selector state
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const countryBoxRef = useRef(null);

  useEffect(() => {
    if (selectedPlan) {
      setFormData((prev) => ({
        ...prev,
        message: prev.message
          ? prev.message
          : `Interested in the ${selectedPlan} plan for our team. Please share onboarding and pricing details.`,
      }));
    }
  }, [selectedPlan]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (countryBoxRef.current && !countryBoxRef.current.contains(e.target)) {
        setCountryOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q),
    );
  }, [countrySearch]);

  const selectedCountryObj = useMemo(
    () => getCountryByName(formData.country),
    [formData.country],
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  const handleSelectCountry = (countryItem) => {
    setFormData((prev) => {
      const currentPhone = prev.phone.trim();
      const shouldPrefillDial =
        !currentPhone ||
        COUNTRIES.some((c) => c.dialCode !== "+" && currentPhone === c.dialCode);
      return {
        ...prev,
        country: countryItem.name,
        phone:
          shouldPrefillDial && countryItem.dialCode !== "+"
            ? `${countryItem.dialCode} `
            : prev.phone,
      };
    });
    setErrors((prev) => ({ ...prev, country: "" }));
    setCountryOpen(false);
    setCountrySearch("");
  };

  const validate = () => {
    const next = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      next.fullName = "Full name must be at least 2 characters.";
    }
    if (!formData.companyName.trim() || formData.companyName.trim().length < 2) {
      next.companyName = "Company name is required.";
    }
    if (
      !formData.email.trim() ||
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email.trim())
    ) {
      next.email = "Enter a valid work or personal email address.";
    }

    const phoneClean = formData.phone.trim();
    const digitsOnly = phoneClean.replace(/\D/g, "");
    if (
      !phoneClean ||
      !/^[0-9+\-\s()]{7,20}$/.test(phoneClean) ||
      digitsOnly.length < 7
    ) {
      next.phone = "Enter a valid phone number (at least 7 digits).";
    }

    if (!formData.country) {
      next.country = "Please select your country.";
    }
    if (!formData.industry) {
      next.industry = "Please select an industry.";
    }
    if (!formData.companySize) {
      next.companySize = "Please select your company size.";
    }
    if (!formData.message.trim() || formData.message.trim().length < 15) {
      next.message = "Please provide at least 15 characters describing your needs.";
    } else if (formData.message.length > 3000) {
      next.message = "Message cannot exceed 3000 characters.";
    }
    if (!formData.consentAccepted) {
      next.consentAccepted = "Please accept the Privacy Policy to continue.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError("");

    if (!validate()) {
      toast.error("Please fix the highlighted form fields.");
      return;
    }

    try {
      setSubmitting(true);
      const attribution = detectSourceInfo();
      const { data } = await submitInquiry({
        ...formData,
        ...attribution,
      });

      setSubmittedRecord(data.data);
      setFormData(INITIAL_FORM);
      setErrors({});
      toast.success("Inquiry submitted! Reference ID generated.");
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        "Could not submit inquiry. Please try again.",
      );
      setServerError(msg);
      if (error?.response?.data?.details) {
        setErrors((prev) => ({ ...prev, ...error.response.data.details }));
      }
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const copyReference = async () => {
    if (!submittedRecord?.referenceId) return;
    try {
      await navigator.clipboard.writeText(submittedRecord.referenceId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const inputBase = (hasError) =>
    `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
      hasError
        ? "border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
        : "border-zinc-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:focus:border-indigo-400"
    }`;

  return (
    <section
      id="contact"
      className="bg-zinc-50/70 py-16 dark:bg-zinc-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Contact Sales
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            Tell us about your team and pipeline goals.
          </h2>
          <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
            Every submission enters FlowCRM immediately with a tracking
            reference ID.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left Context Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-7 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-5 lg:p-9">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                <Sparkles size={13} />
                Direct CRM Ingestion
              </div>

              <h3 className="mt-4 text-2xl font-semibold text-zinc-950 dark:text-white">
                What happens after you submit?
              </h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Your inquiry is persisted directly in our MongoDB CRM database
                and routed for qualification.
              </p>

              <ul className="mt-7 space-y-4 text-sm text-zinc-700 dark:text-zinc-300">
                {[
                  "Instant reference ID generated for your inquiry",
                  "Server-side validation, spam protection, and duplicate safeguards",
                  "Automatic lead scoring and priority classification",
                  "Assigned to the right sales representative for follow-up",
                ].map((text) => (
                  <li key={text} className="flex items-start gap-3">
                    <CheckCircle2
                      size={18}
                      className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                    />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                <ShieldCheck size={16} className="text-indigo-600 dark:text-indigo-400" />
                Data Protection &amp; Privacy
              </div>
              <p className="mt-1.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                Submitted details are stored securely and accessible only to
                authenticated team members governed by role-based permissions.
              </p>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8 lg:col-span-7 lg:p-10">
            {submittedRecord ? (
              <div className="py-6 text-center sm:py-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="mt-5 text-2xl font-semibold text-zinc-950 dark:text-white">
                  Inquiry Received
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                  Thank you,{" "}
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    {submittedRecord.fullName}
                  </strong>
                  . Your request for{" "}
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    {submittedRecord.companyName}
                  </strong>{" "}
                  is now logged in FlowCRM.
                </p>

                <div className="mx-auto mt-6 flex max-w-sm items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="text-left">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                      Reference ID
                    </p>
                    <p className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      {submittedRecord.referenceId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyReference}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    {copiedRef ? <Check size={14} /> : <Copy size={14} />}
                    {copiedRef ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800">
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                      Product Inquiry Form
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Fields marked with <span className="text-rose-500">*</span> are required.
                    </p>
                  </div>
                  {selectedPlan && (
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                      Plan Interest: {selectedPlan}
                    </span>
                  )}
                </div>

                {/* Honeypot anti-spam trap (hidden from real users & screen readers) */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website-hp">Leave this field blank</label>
                  <input
                    id="website-hp"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                  >
                    {serverError}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Priya Nair"
                      aria-invalid={Boolean(errors.fullName)}
                      className={inputBase(errors.fullName)}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="companyName"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Company Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="companyName"
                      name="companyName"
                      type="text"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="Acme Technologies Pvt Ltd"
                      aria-invalid={Boolean(errors.companyName)}
                      className={inputBase(errors.companyName)}
                    />
                    {errors.companyName && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.companyName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Work Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="priya@company.com"
                      aria-invalid={Boolean(errors.email)}
                      className={inputBase(errors.email)}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Searchable Country Dropdown */}
                  <div ref={countryBoxRef} className="relative">
                    <label
                      htmlFor="country-btn"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Country <span className="text-rose-500">*</span>
                    </label>
                    <button
                      id="country-btn"
                      type="button"
                      onClick={() => setCountryOpen((o) => !o)}
                      aria-expanded={countryOpen}
                      aria-haspopup="listbox"
                      className={`${inputBase(errors.country)} flex cursor-pointer items-center justify-between text-left`}
                    >
                      <span
                        className={
                          formData.country
                            ? "text-zinc-900 dark:text-zinc-100"
                            : "text-zinc-400 dark:text-zinc-500"
                        }
                      >
                        {formData.country
                          ? `${formData.country}${selectedCountryObj?.dialCode && selectedCountryObj.dialCode !== "+" ? ` (${selectedCountryObj.dialCode})` : ""}`
                          : "Select Country"}
                      </span>
                      <ChevronDown size={16} className="text-zinc-400" />
                    </button>

                    {countryOpen && (
                      <div className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                        <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
                          <Search size={14} className="text-zinc-400" />
                          <input
                            type="text"
                            autoFocus
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder="Search country or dial code..."
                            className="w-full bg-transparent text-xs text-zinc-900 outline-none dark:text-zinc-100"
                          />
                        </div>
                        <ul
                          role="listbox"
                          className="max-h-52 overflow-y-auto p-1"
                        >
                          {filteredCountries.length === 0 ? (
                            <li className="px-3 py-2 text-xs text-zinc-500">
                              No countries match "{countrySearch}"
                            </li>
                          ) : (
                            filteredCountries.map((c) => (
                              <li key={c.code}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectCountry(c)}
                                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition hover:bg-indigo-50 dark:hover:bg-indigo-500/10 ${
                                    formData.country === c.name
                                      ? "bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                      : "text-zinc-700 dark:text-zinc-200"
                                  }`}
                                >
                                  <span>{c.name}</span>
                                  <span className="text-zinc-400">
                                    {c.dialCode}
                                  </span>
                                </button>
                              </li>
                            ))
                          )}
                        </ul>
                      </div>
                    )}
                    {errors.country && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.country}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder={
                        selectedCountryObj?.placeholder || "+91 98765 43210"
                      }
                      aria-invalid={Boolean(errors.phone)}
                      className={inputBase(errors.phone)}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="industry"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Industry <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="industry"
                      name="industry"
                      value={formData.industry}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.industry)}
                      className={inputBase(errors.industry)}
                    >
                      <option value="">Select Industry</option>
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                    {errors.industry && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.industry}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="companySize"
                    className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Company Size <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="companySize"
                    name="companySize"
                    value={formData.companySize}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.companySize)}
                    className={inputBase(errors.companySize)}
                  >
                    <option value="">Select Company Size</option>
                    {COMPANY_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  {errors.companySize && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {errors.companySize}
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="message"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      How can we help? <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-zinc-400 tabular-nums">
                      {formData.message.length} / 3000
                    </span>
                  </div>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    maxLength={3000}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Share your team size, target workflow, or questions for our team..."
                    aria-invalid={Boolean(errors.message)}
                    className={`${inputBase(errors.message)} resize-y`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <input
                      type="checkbox"
                      name="consentAccepted"
                      checked={formData.consentAccepted}
                      onChange={handleChange}
                      className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>
                      I agree to the{" "}
                      <Link
                        to="/privacy"
                        className="font-medium text-indigo-600 underline hover:text-indigo-700 dark:text-indigo-400"
                      >
                        Privacy Policy
                      </Link>{" "}
                      and{" "}
                      <Link
                        to="/terms"
                        className="font-medium text-indigo-600 underline hover:text-indigo-700 dark:text-indigo-400"
                      >
                        Terms of Service
                      </Link>{" "}
                      regarding storing and reviewing this inquiry.
                    </span>
                  </label>
                  {errors.consentAccepted && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {errors.consentAccepted}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Submitting Inquiry...
                    </>
                  ) : (
                    <>
                      Submit Inquiry
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;

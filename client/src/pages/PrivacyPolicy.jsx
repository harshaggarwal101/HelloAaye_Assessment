import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const PrivacyPolicy = () => {
  useDocumentTitle("Privacy Policy — FlowCRM");

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          <ArrowLeft size={15} />
          Back to Home
        </Link>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Last updated: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </p>
        <div className="mt-8 space-y-6 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              1. Information Collected via Inquiry Forms
            </h2>
            <p className="mt-2">
              When you submit a product inquiry through FlowCRM, we collect your
              full name, company name, email address, phone number, country,
              industry, company size, inquiry message, and basic referral
              attribution parameters solely to respond to your business request.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              2. Access Control &amp; Data Protection
            </h2>
            <p className="mt-2">
              Submitted inquiry data is stored in MongoDB and accessed only by
              authenticated team members governed by role-based permissions.
              Internal notes and pipeline metadata are never exposed on public
              endpoints.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              3. Data Retention &amp; Deletion
            </h2>
            <p className="mt-2">
              Authorized administrators can archive, export, or permanently
              delete inquiry records in accordance with organizational retention
              policies.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;

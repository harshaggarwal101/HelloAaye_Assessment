import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const Terms = () => {
  useDocumentTitle("Terms & Conditions — FlowCRM");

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
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Last updated: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </p>
        <div className="mt-8 space-y-6 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              1. Acceptable Use
            </h2>
            <p className="mt-2">
              You agree to provide accurate business contact information when
              submitting inquiries and not to submit automated spam, malicious
              payloads, or unauthorized requests against FlowCRM endpoints.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              2. CRM Workspace Access
            </h2>
            <p className="mt-2">
              Administrative CRM access is restricted to provisioned accounts.
              Account holders are responsible for safeguarding their credentials
              and operating within their assigned role permissions.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Terms;

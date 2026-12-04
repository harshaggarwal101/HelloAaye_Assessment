import { useState } from "react";
import { Plus } from "lucide-react";

const FAQS = [
  {
    question: "What does FlowCRM do?",
    answer:
      "FlowCRM combines a conversion-focused public inquiry capture experience with an authenticated B2B Lead Management CRM. Every submission is validated, scored, checked for duplicates, and stored in MongoDB for immediate sales triage.",
  },
  {
    question: "How are incoming business inquiries managed?",
    answer:
      "Inquiries enter the CRM with status New and a unique reference ID (e.g., INQ-261204-XXXX). Authorized admins can search, filter, sort, assign leads to sales reps, move deals across an 8-stage Kanban pipeline, add private internal notes, and schedule follow-up reminders.",
  },
  {
    question: "How secure is the admin dashboard and CRM data?",
    answer:
      "The /admin workspace requires authentication via bcrypt-hashed credentials and HttpOnly JWT cookies. Endpoints enforce server-side role-based access control (Super Admin, Admin, Sales Rep), rate limiting, NoSQL operator sanitization, and audit logging.",
  },
  {
    question: "Can multiple team members collaborate with different permissions?",
    answer:
      "Yes. Super Admins manage team accounts and permanent deletions; Admins manage inquiries, assignments, and exports; and Sales Representatives can view and work only the leads assigned to them.",
  },
  {
    question: "Can I export or import my inquiry data?",
    answer:
      "Yes. Authorized team members can export filtered or selected inquiries to CSV with spreadsheet formula-injection protection. Admins and Super Admins can also batch-import inquiries from CSV with row validation.",
  },
  {
    question: "How can I contact sales or schedule a walkthrough?",
    answer:
      "Use the Contact Sales form directly below on this page. Once submitted, you will receive an instant confirmation with your inquiry reference ID.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      className="border-t border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-950 sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            FAQ
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            Frequently asked questions.
          </h2>
        </div>

        <div className="mt-10 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-zinc-50/40 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/40">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 sm:text-base">
                    {faq.question}
                  </span>
                  <Plus
                    size={18}
                    className={`shrink-0 text-zinc-500 transition-transform duration-200 ${
                      isOpen ? "rotate-45 text-indigo-600 dark:text-indigo-400" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;

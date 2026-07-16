import { useState } from "react";
import { Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const faqs = [
  {
    question: "What is FlowCRM?",
    answer:
      "FlowCRM is a cloud-based CRM platform that helps businesses manage leads, customers, and sales pipelines from a single workspace. It also provides automation tools, analytics, and collaboration features so your sales team can stay organized and close deals more efficiently.",
  },
  {
    question: "Can I try FlowCRM for free?",
    answer:
      "Yes. Our Starter plan is completely free and gives you access to the core CRM features. If you need advanced automation, analytics, or team collaboration tools, you can start a free trial of the Growth plan at any time.",
  },
  {
    question: "Can I upgrade or downgrade later?",
    answer:
      "Absolutely. You can change your subscription whenever your business needs evolve. Your data, customers, and sales history remain intact during the transition, making upgrades and downgrades seamless.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes. We use secure authentication, encrypted data storage, and role-based access controls to protect your information. Our infrastructure is designed with security best practices to ensure your customer data remains safe.",
  },
  {
    question: "Do you offer enterprise support?",
    answer:
      "Yes. Enterprise customers receive dedicated onboarding, priority support, custom integrations, and advanced security options. Our team works closely with you to ensure a smooth deployment and long-term success.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section
      id="faq"
      className="bg-white py-16 transition-colors duration-300 dark:bg-zinc-950 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Header */}
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 sm:text-sm">
            FAQ
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl lg:text-5xl">
            Frequently asked questions.
          </h2>

          <p className="mt-5 text-base text-zinc-600 dark:text-zinc-400 sm:mt-6 sm:text-lg">
            Everything you need to know before getting started.
          </p>
        </div>

        {/* FAQ List */}
        <div className="mt-12 sm:mt-16">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.question}
                className="group rounded-xl border-b border-zinc-200 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-6 px-2 py-6 text-left"
                >
                  <h3
                    className={`text-base font-medium transition-colors sm:text-lg ${
                      isOpen
                        ? "text-black dark:text-white"
                        : "text-zinc-900 dark:text-zinc-100"
                    }`}
                  >
                    {faq.question}
                  </h3>

                  <motion.div
                    animate={{
                      rotate: isOpen ? 45 : 0,
                    }}
                    transition={{
                      duration: 0.25,
                      ease: "easeInOut",
                    }}
                    className="shrink-0 text-zinc-700 dark:text-zinc-300"
                  >
                    <Plus size={20} />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{
                        height: 0,
                        opacity: 0,
                        y: -5,
                      }}
                      animate={{
                        height: "auto",
                        opacity: 1,
                        y: 0,
                      }}
                      exit={{
                        height: 0,
                        opacity: 0,
                        y: -5,
                      }}
                      transition={{
                        duration: 0.35,
                        ease: [0.25, 1, 0.5, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-3xl px-2 pb-6 text-sm leading-7 text-zinc-600 dark:text-zinc-400 sm:text-base sm:leading-8">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

import InputField from "./Form/InputField";
import SelectField from "./Form/SelectField";
import TextAreaField from "./Form/TextAreaField";

import { submitInquiry } from "../api/inquiryApi";

const countries = [
  "Select Country",
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
];

const industries = [
  "Select Industry",
  "Technology",
  "Finance",
  "Healthcare",
  "Education",
  "Retail",
  "Manufacturing",
  "Other",
];

const companySizes = [
  "Select Company Size",
  "1–10 Employees",
  "11–50 Employees",
  "51–200 Employees",
  "201–1000 Employees",
  "1000+ Employees",
];

const initialForm = {
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  country: "",
  industry: "",
  companySize: "",
  message: "",
};

const benefits = [
  "Product specialists respond within one business day",
  "Secure and reliable CRM infrastructure",
  "Personalized onboarding for your team",
  "Flexible plans that scale with your business",
];

const ContactSection = () => {
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = "Full name must be at least 3 characters.";
    }

    if (!formData.companyName.trim()) {
      newErrors.companyName = "Company name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[0-9+\-\s()]{8,15}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid phone number.";
    }

    if (!formData.country || formData.country === "Select Country") {
      newErrors.country = "Please select a country.";
    }

    if (!formData.industry || formData.industry === "Select Industry") {
      newErrors.industry = "Please select an industry.";
    }

    if (
      !formData.companySize ||
      formData.companySize === "Select Company Size"
    ) {
      newErrors.companySize = "Please select your company size.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required.";
    } else if (formData.message.trim().length < 15) {
      newErrors.message = "Message should be at least 15 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const { data } = await submitInquiry(formData);

      alert(data.message);

      setFormData(initialForm);
      setErrors({});
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-zinc-50 py-16 dark:bg-zinc-950 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading */}

        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 sm:text-sm">
            Contact Sales
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
            Ready to grow your business?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-zinc-600 dark:text-zinc-400 sm:text-lg">
            Tell us about your goals and our team will help you find the right
            FlowCRM solution.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-5">
          {/* Benefits Card */}

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-2 lg:p-10"
          >
            <h3 className="text-3xl font-semibold text-zinc-950 dark:text-white">
              Why choose FlowCRM?
            </h3>

            <p className="mt-4 leading-7 text-zinc-600 dark:text-zinc-400">
              Join hundreds of teams improving their sales process with a simple
              and powerful CRM platform.
            </p>

            <div className="mt-8 space-y-5">
              {benefits.map((item) => (
                <div key={item} className="flex gap-3">
                  <CheckCircle2
                    size={22}
                    className="shrink-0 text-black dark:text-white"
                  />

                  <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {item}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-700 dark:bg-zinc-800">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Trusted by
              </p>

              <p className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-white">
                500+
              </p>

              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Growing businesses worldwide
              </p>
            </div>
          </motion.div>

          {/* Form Card */}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8 lg:col-span-3 lg:p-10"
          >
            <h3 className="text-2xl font-semibold text-zinc-950 dark:text-white">
              Request a Demo
            </h3>

            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              Takes less than two minutes.
            </p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <InputField
                  label="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  error={errors.fullName}
                  placeholder="John Doe"
                />

                <InputField
                  label="Company Name"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  error={errors.companyName}
                  placeholder="Acme Inc."
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <InputField
                  label="Email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={errors.email}
                  placeholder="john@example.com"
                />

                <InputField
                  label="Phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  placeholder="+91 9876543210"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <SelectField
                  label="Country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  error={errors.country}
                  options={countries}
                />

                <SelectField
                  label="Industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  error={errors.industry}
                  options={industries}
                />
              </div>

              <SelectField
                label="Company Size"
                name="companySize"
                value={formData.companySize}
                onChange={handleChange}
                error={errors.companySize}
                options={companySizes}
              />

              <TextAreaField
                label="How can we help?"
                name="message"
                value={formData.message}
                onChange={handleChange}
                error={errors.message}
                placeholder="Tell us about your requirements..."
              />

              <button
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-3 font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  "Sending..."
                ) : (
                  <>
                    Send Inquiry
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
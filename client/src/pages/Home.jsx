import { useState } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import TrustedCompanies from "../components/TrustedCompanies";
import ProductPreview from "../components/ProductPreview";
import Features from "../components/Features";
import HowItWorks from "../components/HowItWorks";
import Solutions from "../components/Solutions";
import Pricing from "../components/Pricing";
import Testimonials from "../components/Testimonials";
import FAQ from "../components/FAQ";
import ContactSection from "../components/ContactSection";
import Footer from "../components/Footer";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const Home = () => {
  const [selectedPlan, setSelectedPlan] = useState("");
  useDocumentTitle("FlowCRM — Modern B2B Lead Management & Revenue Pipeline Platform");

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Navbar />
      <main>
        <Hero />
        <TrustedCompanies />
        <ProductPreview />
        <Features />
        <HowItWorks />
        <Solutions />
        <Pricing onSelectPlan={setSelectedPlan} />
        <Testimonials />
        <FAQ />
        <ContactSection selectedPlan={selectedPlan} />
      </main>
      <Footer />
    </div>
  );
};

export default Home;

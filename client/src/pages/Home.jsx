import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import TrustedCompanies from "../components/TrustedCompanies";
import Features from "../components/Features";
import HowItWorks from "../components/HowItWorks";
import Pricing from "../components/Pricing";
import Testimonials from "../components/Testimonials";
import FAQ from "../components/FAQ";
import ContactSection from "../components/ContactSection";

const Home = () => {
  return (
    <>
      <Navbar />
      <Hero />
      <TrustedCompanies/>
      <Features/>
      <HowItWorks/>
      <Pricing/>
      <Testimonials/>
      <FAQ/>
      <ContactSection/>
    </>
  );
};

export default Home;

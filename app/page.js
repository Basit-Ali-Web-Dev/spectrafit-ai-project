import HomeNavbar from "@/components/HomeNavbar";
import HeroSection from "@/components/HeroSection";
import StatsSection from "@/components/StatsSection";
import FeaturesSection from "@/components/FeaturesSection";
import CuttingEdgeFeatures from "@/components/CuttingEdgeFeatures";
import HowItWorks from "@/components/HowItWorks";
import WorksEverywhere from "@/components/WorksEverywhere";
import LovedByUsers from "@/components/LovedByUsers";
import FAQ from "@/components/FAQ";
import ReadyToTransform from "@/components/ReadyToTransform";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#eef6f9]">
      <HomeNavbar />
      <HeroSection />
      <StatsSection />
      <FeaturesSection />
      <CuttingEdgeFeatures />
      <HowItWorks />
      <WorksEverywhere />
      <LovedByUsers />
      <FAQ />
      <ReadyToTransform />
      <Footer />
    </main>
  );
}

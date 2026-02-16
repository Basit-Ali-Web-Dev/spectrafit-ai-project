import UpgradeToPremium from "@/components/UpgradeToPremium";
import PricingSection from "@/components/PricingSection";
import PremiumFeatures from "@/components/PremiumFeatures";
import SuccessStories from "@/components/SuccessStories";

export default function PremiumPage() {
  return (
    <main className="min-h-screen bg-[#eef6f9]">
        <UpgradeToPremium />
        <PricingSection /> 
        <PremiumFeatures />
        <SuccessStories />
    </main>
  );
}

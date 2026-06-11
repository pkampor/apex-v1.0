import { Hero } from "@/components/blocks/Hero";
import { ReserveTicker } from "@/components/blocks/ReserveTicker";
import { PopularDirections } from "@/components/blocks/PopularDirections";
import { PaymentMethodsStrip } from "@/components/blocks/PaymentMethodsStrip";
import { WhyUs } from "@/components/blocks/WhyUs";
import { TrustStats } from "@/components/blocks/TrustStats";
import { HowItWorks } from "@/components/blocks/HowItWorks";
import { ActivityFeed } from "@/components/blocks/ActivityFeed";
import { Reviews } from "@/components/blocks/Reviews";
import { Faq } from "@/components/blocks/Faq";
import { CtaBand } from "@/components/blocks/CtaBand";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ReserveTicker />
      <PopularDirections />
      <PaymentMethodsStrip />
      <WhyUs />
      <TrustStats />
      <HowItWorks />
      <ActivityFeed />
      <Reviews />
      <Faq />
      <CtaBand />
    </>
  );
}

import { Navbar } from '@/components/Navbar';
import { Hero3DMonolith } from '@/components/Hero3DMonolith';
import { BentoArchitecture } from '@/components/BentoArchitecture';
import { CommandPlayground } from '@/components/CommandPlayground';
import { EnterpriseMatrix } from '@/components/EnterpriseMatrix';
import { PricingAndGovernance } from '@/components/PricingAndGovernance';
import { LaunchCtaFooter } from '@/components/LaunchCtaFooter';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#FAFAFA]">
      <Navbar />
      <main>
        <Hero3DMonolith />
        <BentoArchitecture />
        <CommandPlayground />
        <EnterpriseMatrix />
        <PricingAndGovernance />
        <LaunchCtaFooter />
      </main>
      <WhatsAppFloat />
    </div>
  );
}

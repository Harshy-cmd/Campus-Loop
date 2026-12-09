import { SmoothScroll } from '@/components/landing/SmoothScroll';
import { LandingNavbar } from '@/components/landing/Navbar';
import { LandingHero } from '@/components/landing/Hero';
import { LandingBeforeAfter } from '@/components/landing/BeforeAfter';
import { LandingRoleCards } from '@/components/landing/RoleCards';
import { LandingPhilosophy } from '@/components/landing/Philosophy';
import { LandingFeatures } from '@/components/landing/Features';
import { LandingHowItWorks } from '@/components/landing/HowItWorks';
import { LandingTelemetry } from '@/components/landing/Telemetry';
import { LandingCategories } from '@/components/landing/Categories';
import { LandingPortalPreview } from '@/components/landing/PortalPreview';
import { LandingTrust } from '@/components/landing/Trust';
import { LandingFAQ } from '@/components/landing/FAQ';
import { LandingFinalCTA } from '@/components/landing/FinalCTA';

export default function LandingPreviewPage() {
  return (
    <SmoothScroll>
      <div className="landing-root min-h-screen flex flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
        <LandingNavbar />
        <main className="flex-1">
          <LandingHero />
          <LandingBeforeAfter />
          <LandingRoleCards />
          <LandingPhilosophy />
          <LandingFeatures />
          <LandingHowItWorks />
          <LandingTelemetry />
          <LandingCategories />
          <LandingPortalPreview />
          <LandingTrust />
          <LandingFAQ />
          <LandingFinalCTA />
        </main>
      </div>
    </SmoothScroll>
  );
}

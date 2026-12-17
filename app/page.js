import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { LandingHero } from '@/components/landing/LandingHero';

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <div
        aria-hidden="true"
        className="bg-mentor-grid grid-fade-mask pointer-events-none fixed inset-0 z-0 opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-0 z-0 h-[440px] w-[760px] -translate-x-1/2 rounded-full bg-teal-500/12 blur-[140px]"
      />
      <PublicNavbar />
      <main className="flex-1">
        <LandingHero />
      </main>
      <PublicFooter />
    </div>
  );
}
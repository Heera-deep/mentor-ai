import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { LandingHero } from '@/components/landing/LandingHero';

export default function HomePage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--bg-canvas)]">
      <div
        aria-hidden="true"
        className="bg-mentor-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-[620px]"
      />
      <PublicNavbar />
      <main className="relative z-10 flex-1">
        <LandingHero />
      </main>
      <PublicFooter />
    </div>
  );
}
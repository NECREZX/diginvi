import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#F5F5F4] border-t border-[#E7E5E4]">
      <div className="max-w-[1280px] mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#E7E5E4]">
          <div>
            <div className="text-xl font-bold tracking-tight text-[#1C1917]">
              Diginvi
            </div>
            <div className="mt-2 text-sm text-[#7A7067]">
              Create. Personalize. Celebrate.
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold text-[#1C1917] mb-3">
              Platform
            </div>
            <ul className="space-y-2 text-sm text-[#7A7067]">
              <li>
                <Link href="/templates" className="hover:text-[#1C1917] transition-colors">
                  Templates
                </Link>
              </li>
              <li>
                <Link href="/builder/new" className="hover:text-[#1C1917] transition-colors">
                  Invitation Builder
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#1C1917] transition-colors">
                  Creator Dashboard
                </Link>
              </li>
              <li>
                <Link href="/i/alisha-raka?to=Rifqi" className="hover:text-[#1C1917] transition-colors">
                  Live Demo Invitation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-sm font-semibold text-[#1C1917] mb-3">
              Categories
            </div>
            <ul className="space-y-2 text-sm text-[#7A7067]">
              <li>
                <Link href="/templates?category=Wedding" className="hover:text-[#1C1917] transition-colors">
                  Wedding
                </Link>
              </li>
              <li>
                <Link href="/templates?category=Engagement" className="hover:text-[#1C1917] transition-colors">
                  Engagement
                </Link>
              </li>
              <li>
                <Link href="/templates?category=Birthday" className="hover:text-[#1C1917] transition-colors">
                  Birthday
                </Link>
              </li>
              <li>
                <Link href="/templates?category=Graduation" className="hover:text-[#1C1917] transition-colors">
                  Graduation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-sm font-semibold text-[#1C1917] mb-3">
              Guest Experience
            </div>
            <ul className="space-y-2 text-sm text-[#7A7067]">
              <li>
                <Link href="/#features" className="hover:text-[#1C1917] transition-colors">
                  RSVP System
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-[#1C1917] transition-colors">
                  Digital Guestbook
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-[#1C1917] transition-colors">
                  Share Your Moments
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-[#1C1917] transition-colors">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#7A7067]">
          <div>© {new Date().getFullYear()} Diginvi. All rights reserved.</div>
          <div>Local Demo Mode · IndexedDB &amp; LocalStorage</div>
        </div>
      </div>
    </footer>
  );
}

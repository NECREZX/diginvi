'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/templates', label: 'Templates' },
    { href: '/#features', label: 'Features' },
    { href: '/#pricing', label: 'Pricing' },
    { href: '/#faq', label: 'FAQ' },
    { href: '/dashboard', label: 'Dashboard' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E7E5E4]">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
        >
          Diginvi
        </Link>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#7A7067]">
          {navLinks.map((link) => {
            const active =
              link.href !== '/' &&
              !link.href.startsWith('/#') &&
              pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
                  active ? 'text-[#1C1917] underline underline-offset-8 decoration-[#8B6D52]' : ''
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/builder/new"
            className="hidden sm:inline-flex items-center justify-center h-10 px-5 text-sm font-medium text-[#FFFFFF] bg-[#1C1917] hover:bg-[#5C4B3E] transition-colors whitespace-nowrap shrink-0"
          >
            Create Invitation
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-[#E7E5E4] text-[#1C1917]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E7E5E4] bg-[#FFFFFF] px-6 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-[#1C1917] border-b border-[#F5F5F4]"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/builder/new"
            onClick={() => setMobileOpen(false)}
            className="inline-flex w-full items-center justify-center h-11 text-sm font-medium text-[#FFFFFF] bg-[#1C1917]"
          >
            Create Invitation
          </Link>
        </div>
      )}
    </header>
  );
}

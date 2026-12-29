import React from "react";
import Link from "next/link";
import Image from "next/image";

const FOOTER_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "Benefits", href: "#benefits" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About", href: "#about" },
  { label: "Login", href: "/login" },
];

export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800/80 bg-slate-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-slate-800/70">
          {/* Brand */}
          <div className="space-y-2.5 max-w-sm">
            <Link href="#home" className="inline-flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-white/95 p-1 ring-1 ring-white/20 flex items-center justify-center shrink-0">
                <Image
                  src="/logo.png"
                  alt="SaurX CRM Logo"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain"
                />
              </span>
              <span className="text-base font-bold text-slate-100 tracking-tight">
                SaurX CRM
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Smarter business management, designed for better everyday operations.
            </p>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {FOOTER_LINKS.map((item) =>
              item.href.startsWith("/") ? (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-sm text-slate-400 hover:text-indigo-400 transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-sm text-slate-400 hover:text-indigo-400 transition-colors"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>
        </div>

        {/* Bottom Attribution Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {year} SaurX CRM. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Built by Saurabh Gohil</span>
            <span className="text-slate-700" aria-hidden="true">•</span>
            <a
              href="https://portfolio-saurabh-1410.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-indigo-400 transition-colors font-medium whitespace-nowrap"
            >
              My Portfolio ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

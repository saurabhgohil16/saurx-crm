import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

export function FinalCTA() {
  return (
    <section className="py-16 sm:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative rounded-3xl bg-slate-900/90 border border-slate-800 p-8 sm:p-12 text-center shadow-2xl overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-indigo-600/15 rounded-full blur-3xl"
            />
            <div className="relative space-y-5 max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Ready When You Are
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
                Take Control of Your Business Operations.
              </h2>
              <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
                Bring your customer records, service board, and billing workflows together in SaurX CRM.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/login"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition-all inline-flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Enter Your Workspace
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/register"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 text-sm font-semibold transition-all inline-flex items-center justify-center"
                >
                  Create an Account
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

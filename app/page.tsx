"use client";
import Image from "next/image";

export default function ComingSoon() {
  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-800 overflow-hidden relative">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-50/50 via-transparent to-teal-50/50"></div>

      {/* Strong vignette effect - darkness around borders */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(15,23,42,0.25)_100%)]"></div>

      {/* Minimal decorative line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-b from-transparent via-cyan-500/50 to-transparent"></div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        {/* Logo */}
        <div className="mb-12">
          <Image
            src="/one-global-logo.png"
            alt="One Global Hospitality"
            width={220}
            height={130}
            className="h-auto w-full max-w-[200px] md:max-w-[260px]"
            priority
          />
        </div>

        {/* Divider */}
        <div className="w-24 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent mb-12"></div>

        {/* Main Content */}
        <div className="text-center max-w-xl">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-wide mb-6 text-slate-800">
            Coming <span className="text-cyan-600 font-normal">Soon</span>
          </h1>

          <p className="text-slate-500 text-lg md:text-xl font-light leading-relaxed mb-16">
            We&apos;re crafting something exceptional in global hospitality.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-4">
            <div className="px-6 py-3 border border-slate-200 rounded-full text-sm text-slate-600 bg-white/70 shadow-sm">
              Global Reach
            </div>
            <div className="px-6 py-3 border border-slate-200 rounded-full text-sm text-slate-600 bg-white/70 shadow-sm">
              Premium Service
            </div>
            <div className="px-6 py-3 border border-slate-200 rounded-full text-sm text-slate-600 bg-white/70 shadow-sm">
              Innovation
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-6 w-full text-center">
          <p className="text-slate-400 text-sm">
            © 2026 One Global Hospitality
          </p>
        </div>
      </div>
    </main>
  );
}

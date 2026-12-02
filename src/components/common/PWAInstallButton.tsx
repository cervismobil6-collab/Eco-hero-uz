import React, { useState } from 'react';
import { Download, Share2, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running as an installed PWA or inside Telegram WebApp, hide or show minimal
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop flow
  if (isInstallable) {
    if (compact) {
      return (
        <button
          onClick={install}
          title="EcoHero ilovasini o'rnatish"
          className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span className="hidden md:inline">Ilovani o'rnatish</span>
        </button>
      );
    }

    return (
      <button
        onClick={install}
        className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-900/30 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>EcoHero PWA o'rnatish</span>
      </button>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          title="iOS O'rnatish"
          className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2 sm:px-3 sm:py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden md:inline">iOS O'rnatish</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl eco-glass-panel p-6 shadow-2xl text-white space-y-4 relative">
              <button
                onClick={() => setShowIOSGuide(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-emerald-200/70 hover:text-white hover:bg-emerald-400/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 text-[#00F5A0] font-bold text-sm">
                <Download className="w-5 h-5" />
                <span>iPhone / iPad da O'rnatish</span>
              </div>

              <div className="space-y-3 text-xs text-emerald-100/85 leading-relaxed">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#03150D]/80 border border-emerald-400/22">
                  <div className="p-1.5 rounded-lg bg-emerald-400/15 text-[#00F5A0]">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <b>1. Safari menyusidagi</b> "Ulashish" (Share) tugmasini bosing.
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#03150D]/80 border border-emerald-400/22">
                  <div className="p-1.5 rounded-lg bg-emerald-400/15 text-[#00F5A0]">
                    <PlusSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <b>2. Ro'yxatdan</b> "Bosh ekranga qo'shish" (Add to Home Screen) ni tanlang.
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl eco-btn-neon text-xs cursor-pointer"
              >
                Tushundim
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

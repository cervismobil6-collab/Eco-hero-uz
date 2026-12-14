import React, { useState } from 'react';
import { Download, Share2, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Eco3DSurface } from './Eco3DPrimitives';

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
          className="p-2 min-h-[40px] rounded-xl eco-well text-[#3F7950] hover:border-[#3F7950]/50 transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 text-[#3F7950]" />
          <span className="hidden md:inline">Ilovani o'rnatish</span>
        </button>
      );
    }

    return (
      <button
        onClick={install}
        className="flex items-center gap-2 rounded-xl eco-btn-neon px-4 py-2 min-h-[42px] text-xs font-bold cursor-pointer"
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
          className="flex items-center gap-1.5 rounded-xl eco-well hover:border-[#3F7950]/45 p-2 sm:px-3 sm:py-1.5 min-h-[40px] text-xs font-semibold text-[#3F7950] transition cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden md:inline">iOS O'rnatish</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26352A]/50 backdrop-blur-md p-4">
            <Eco3DSurface
              variant="panel"
              className="w-full max-w-sm rounded-3xl border-[#3F7950]/30 p-6 shadow-[0_24px_60px_rgba(38,53,42,0.22)] text-[#26352A] space-y-4 relative"
            >
              <button
                onClick={() => setShowIOSGuide(false)}
                className="absolute top-4 right-4 min-w-[38px] min-h-[38px] p-1.5 rounded-xl eco-well text-[#73776C] hover:text-[#26352A] flex items-center justify-center cursor-pointer"
                aria-label="Yopish"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 text-[#3F7950] font-bold text-sm pr-8">
                <Download className="w-5 h-5" />
                <span>iPhone / iPad da O'rnatish</span>
              </div>

              <div className="space-y-3 text-xs text-[#73776C] leading-relaxed">
                <div className="flex items-start gap-2.5 p-3 rounded-xl eco-well">
                  <div className="p-1.5 rounded-lg bg-[#3F7950]/12 text-[#3F7950] shrink-0">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <b className="text-[#26352A]">1. Safari menyusidagi</b> &quot;Ulashish&quot; (Share) tugmasini bosing.
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-xl eco-well">
                  <div className="p-1.5 rounded-lg bg-[#3F7950]/12 text-[#3F7950] shrink-0">
                    <PlusSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <b className="text-[#26352A]">2. Ro'yxatdan</b> &quot;Bosh ekranga qo'shish&quot; (Add to Home Screen) ni tanlang.
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 min-h-[44px] rounded-xl eco-btn-neon text-xs cursor-pointer"
              >
                Tushundim
              </button>
            </Eco3DSurface>
          </div>
        )}
      </>
    );
  }

  return null;
};

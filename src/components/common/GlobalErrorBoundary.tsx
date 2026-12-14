import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RefreshCw, Home, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Eco3DSurface } from './Eco3DPrimitives';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[GlobalErrorBoundary] Uncaught application error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  private handleClearCache = async () => {
    try {
      if ('caches' in window) {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map(k => caches.delete(k)));
      }
      localStorage.removeItem('ecohero_active_tab');
      window.location.href = '/';
    } catch (e) {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-[#F5F1E7] text-[#26352A] flex items-center justify-center p-4">
          <Eco3DSurface
            variant="panel"
            className="w-full max-w-lg rounded-3xl border-[#3F7950]/28 p-6 sm:p-8 space-y-6 shadow-[0_24px_60px_rgba(38,53,42,0.16)] text-center relative overflow-hidden"
          >
            <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#69A96B]/14 rounded-full blur-3xl pointer-events-none" />

            <div className="w-16 h-16 rounded-2xl eco-well border-[#3F7950]/30 text-[#3F7950] flex items-center justify-center mx-auto shadow-sm">
              <ShieldAlert className="w-8 h-8 text-[#3F7950]" />
            </div>

            <div className="space-y-2">
              <div className="text-[10.5px] font-black uppercase tracking-[0.2em] text-[#3F7950]">
                Avtomatik Tiklash Tizimi
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-[#26352A] tracking-tight">
                Kutilmagan xatolik yuz berdi
              </h2>
              <p className="text-xs text-[#73776C] leading-relaxed max-w-md mx-auto">
                EcoHero xavfsizlik tizimi xatolikni ushlab qoldi. Ma'lumotlaringiz va balansingiz xavfsiz saqlangan. Ilovani qayta yuklab davom etishingiz mumkin.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <button
                onClick={this.handleReload}
                className="py-3 px-4 min-h-[44px] rounded-xl eco-btn-neon text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Qayta yuklash</span>
              </button>

              <button
                onClick={this.handleGoHome}
                className="py-3 px-4 min-h-[44px] rounded-xl eco-well hover:border-[#3F7950]/40 active:scale-95 text-[#26352A] text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-[#3F7950]" />
                <span>Bosh sahifa</span>
              </button>

              <button
                onClick={this.handleClearCache}
                className="py-3 px-4 min-h-[44px] rounded-xl eco-well hover:border-rose-400/50 text-[#73776C] hover:text-[#26352A] text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Keshni tozalash</span>
              </button>
            </div>

            <div className="pt-2 border-t border-[#8B6545]/18 text-left">
              <button
                onClick={() => this.setState({ showDetails: !this.state.showDetails })}
                className="text-[11px] text-[#73776C] hover:text-[#26352A] flex items-center gap-1 cursor-pointer mx-auto"
              >
                <span>Texnik ma'lumotlar</span>
                {this.state.showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {this.state.showDetails && (
                <div className="mt-3 p-3 rounded-xl eco-well text-[10px] font-mono text-rose-600 max-h-36 overflow-y-auto break-all">
                  <div><b>Xato:</b> {this.state.error?.toString()}</div>
                  {this.state.errorInfo?.componentStack && (
                    <div className="text-[#73776C] mt-1 whitespace-pre-wrap">
                      {this.state.errorInfo.componentStack}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="text-[10px] text-[#8B6545]/75 font-mono">
              EcoHero 2.0 Ultra-Stable Architecture
            </div>
          </Eco3DSurface>
        </div>
      );
    }

    return this.props.children;
  }
}

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  QrCode,
  Search,
  Send,
  ShieldCheck,
  AlertTriangle,
  PackageCheck,
  Loader2,
  Gift,
  UserCheck,
  School as SchoolIcon,
  ExternalLink,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEco } from '../../context/EcoContext';
import { VoucherCheckResult } from '../../types/eco';
import { Eco3DSurface, EcoMetaLine, EcoSectionHeader } from '../common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../../utils/ecoPhotos';

export const VoucherVerifierPanel: React.FC = () => {
  const { user, checkVoucherCode, verifyAndForwardVoucher, shopOrders } = useEco();
  const [codeInput, setCodeInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<VoucherCheckResult | null>(null);
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string | null>(null);

  const isSuperOrMod = user.role === 'super_admin' || user.role === 'moderator';

  const extractCodeFromInput = (raw: string) => {
    const trimmed = raw.trim();
    const voucherMatch = trimmed.match(/\/voucher\/([A-Za-z0-9\-_]+)/i);
    if (voucherMatch?.[1]) return voucherMatch[1].toUpperCase();
    const queryMatch = trimmed.match(/[?&]voucher=([A-Za-z0-9\-_]+)/i);
    if (queryMatch?.[1]) return queryMatch[1].toUpperCase();
    return trimmed.toUpperCase();
  };

  useEffect(() => {
    const code = result?.order?.voucherCode;
    if (!code) {
      setQrPreviewUrl(null);
      return;
    }
    const url = `${window.location.origin}/voucher/${code}`;
    QRCode.toDataURL(url, { width: 160, margin: 1 })
      .then(setQrPreviewUrl)
      .catch(() => setQrPreviewUrl(null));
  }, [result?.order?.voucherCode]);

  const handleCheck = async (e?: React.FormEvent, overrideCode?: string) => {
    if (e) e.preventDefault();
    const extracted = extractCodeFromInput(overrideCode ?? codeInput);
    if (!extracted) return;
    setCodeInput(extracted);
    setChecking(true);
    try {
      const res = await checkVoucherCode(extracted);
      setResult(res);
    } finally {
      setChecking(false);
    }
  };

  const handleAction = async (action: 'forward' | 'deliver') => {
    const code = result?.order?.voucherCode;
    if (!code || submitting) return;
    setSubmitting(true);
    try {
      const res = await verifyAndForwardVoucher(code, {
        note: noteInput.trim() || undefined,
        action,
      });
      if (res.success && res.order) {
        setResult({ valid: true, alreadyDelivered: res.order.status === 'delivered', order: res.order });
        setNoteInput('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const pendingOrForwardedOrders = shopOrders
    .filter(o => o.status !== 'cancelled')
    .slice(0, 6);

  return (
    <div className="space-y-4 text-white">
      <Eco3DSurface variant="card" className="p-4 sm:p-5 rounded-3xl space-y-4">
        <EcoSectionHeader
          eyebrow={isSuperOrMod ? 'Super Admin / HQ' : 'Maktab Admin Tekshiruvi'}
          title="Promokod & QR Vaucher Tekshirgich"
          subtitle="O'quvchi yutgan sovg'a promokodini yoki QR havolasini tekshiring, bazadan tasdiqlang va Super Adminga yuboring."
          icon={<QrCode className="w-5 h-5" />}
        />

        <form onSubmit={e => handleCheck(e)} className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-[#CBD5CE] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={codeInput}
              onChange={e => setCodeInput(e.target.value)}
              placeholder="Promokod (masalan: ECO-XXXX-1234) yoki QR URL kiriting..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl eco-glass-input text-xs font-mono font-bold outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={checking || !codeInput.trim()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl eco-btn-neon disabled:opacity-50 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            <span>{checking ? 'Tekshirilmoqda...' : 'Bazadan Tekshirish'}</span>
          </button>
        </form>

        {/* Verification Result */}
        {result && (
          <div
            className={`p-4 sm:p-5 rounded-2xl border backdrop-blur-md ${
              result.valid && result.order
                ? 'bg-[#2D6A42]/25 border-[#6EE7B7]/35'
                : 'bg-[#B84233]/25 border-[#E06A59]/45'
            }`}
          >
            {!result.valid || !result.order ? (
              <div className="flex items-center gap-3 text-[#FCA5A5]">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <div>
                  <h4 className="font-black text-sm uppercase text-white">Haqiqiy Yutuq Topilmadi</h4>
                  <p className="text-xs text-[#FCA5A5] font-semibold mt-0.5">{result.error}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  <div className="w-20 h-20 rounded-2xl eco-photo-frame overflow-hidden shrink-0">
                    <img
                      src={result.order.itemImageUrl || ECO_PHOTOS.marketGifts}
                      alt={result.order.itemTitle}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = ECO_PHOTOS.marketGifts;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#2D6A42]/90 border border-[#6EE7B7]/40 text-white text-[10px] font-black uppercase flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7]" /> Baza Tasdiqladi: Haqiqiy Yutuq
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border ${
                          result.order.status === 'delivered'
                            ? 'bg-[#2D6A42]/35 text-[#6EE7B7] border-[#6EE7B7]/40'
                            : result.order.verifiedBySchoolAdmin
                            ? 'bg-[#1D6FA5]/35 text-[#7DD3FC] border-[#38BDF8]/40'
                            : 'bg-[#6D442B]/45 text-[#FFD166] border-[#FFD166]/40'
                        }`}
                      >
                        {result.order.status === 'delivered'
                          ? 'Topshirilgan'
                          : result.order.verifiedBySchoolAdmin
                          ? 'Maktab Admini Tasdiqlagan'
                          : 'Kutilmoqda'}
                      </span>
                    </div>
                    <h4 className="text-base font-black uppercase tracking-tight flex items-center gap-2 text-white">
                      <Gift className="w-4 h-4 text-[#FFD166]" />
                      {result.order.itemTitle}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[#CBD5CE]">
                      <div className="flex items-center gap-1.5 font-semibold text-white">
                        <UserCheck className="w-3.5 h-3.5 text-[#6EE7B7]" />
                        <span>G&apos;olib: {result.order.userName}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-semibold text-white">
                        <SchoolIcon className="w-3.5 h-3.5 text-[#7DD3FC]" />
                        <span>{result.order.schoolName}</span>
                      </div>
                      <div className="font-mono font-black text-[#FFD166]">
                        {result.order.voucherCode}
                      </div>
                    </div>
                  </div>
                  {qrPreviewUrl && (
                    <div className="p-2 rounded-2xl bg-white border border-white/25 shrink-0 text-center space-y-1 shadow-md">
                      <img src={qrPreviewUrl} alt="QR" className="w-20 h-20 rounded-xl" />
                      <a
                        href={`/voucher/${result.order.voucherCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-extrabold text-[#2D6A42] inline-flex items-center gap-1 hover:underline"
                      >
                        <span>Tabrik sahifasi</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>

                {result.order.verifiedBySchoolAdmin && (
                  <div className="p-3 rounded-xl bg-[#1D6FA5]/25 border border-[#38BDF8]/35 text-xs font-semibold text-white">
                    Tekshirgan admin: <b>{result.order.verifiedByName || 'Maktab Admini'}</b> · Super Adminga xabar yuborilgan
                  </div>
                )}

                {result.order.status !== 'delivered' && (
                  <div className="space-y-3 pt-2 border-t border-white/15">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={e => setNoteInput(e.target.value)}
                      placeholder="Izoh qo'shing (ixtiyoriy, masalan: o'quvchi guvohnomasi ko'rildi)..."
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl eco-glass-input text-xs font-semibold outline-none"
                    />
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleAction('forward')}
                        className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-[#1D6FA5]/85 hover:bg-[#1D6FA5] border border-[#38BDF8]/40 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
                      >
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        <span>Tasdiqlash &amp; Super Adminga Yuborish</span>
                      </button>
                      {isSuperOrMod && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleAction('deliver')}
                          className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl eco-btn-neon text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <PackageCheck className="w-4 h-4" />
                          <span>Sovg&apos;ani Topshirildi Deb Belgilash</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Eco3DSurface>

      {/* Quick Recent School/Platform Orders List */}
      {pendingOrForwardedOrders.length > 0 && (
        <Eco3DSurface variant="card" className="p-4 sm:p-5 rounded-3xl space-y-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#6EE7B7]">
            So&apos;nggi Vaucherlar (Tezkor Tekshirish)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {pendingOrForwardedOrders.map(order => (
              <button
                key={order.id}
                type="button"
                onClick={() => handleCheck(undefined, order.voucherCode)}
                className="text-left p-3.5 rounded-xl eco-well hover:border-[#6EE7B7]/50 transition-all space-y-1.5 cursor-pointer eco-pressable"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-black text-[#FFD166]">{order.voucherCode}</span>
                  <span className="text-[10px] font-bold uppercase text-[#CBD5CE]">{order.status}</span>
                </div>
                <div className="text-xs font-bold truncate text-white">{order.itemTitle}</div>
                <EcoMetaLine
                  items={[order.userName, order.schoolName]}
                  className="text-[11px] text-[#CBD5CE]"
                />
              </button>
            ))}
          </div>
        </Eco3DSurface>
      )}
    </div>
  );
};

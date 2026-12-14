import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw, CheckCircle2, CloudUpload } from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { getPendingReports, removePendingReport } from '../../services/offlineQueue';
import { isHtmlContentType } from '../../utils/api';

export const OfflineSyncBanner: React.FC = () => {
  const { isOnline, syncBootstrap, showNotification, apiFetch } = useEco();
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const checkPending = async () => {
    try {
      const pending = await getPendingReports();
      setPendingCount(pending.length);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    checkPending();
    const interval = setInterval(checkPending, 8000);
    return () => clearInterval(interval);
  }, []);

  // When internet comes back online, trigger auto-sync
  useEffect(() => {
    if (isOnline && pendingCount > 0 && !isSyncing) {
      handleSync();
    }
  }, [isOnline, pendingCount]);

  const handleSync = async () => {
    if (!isOnline || isSyncing) return;
    setIsSyncing(true);
    try {
      const pending = await getPendingReports();
      let successCount = 0;

      for (const rep of pending) {
        try {
          const res = await apiFetch('/api/reports/submit', {
            method: 'POST',
            body: JSON.stringify({
              clientReportId: rep.id,
              title: rep.title,
              description: rep.description,
              category: rep.category,
              severity: rep.severity,
              region: rep.region,
              district: rep.district,
              address: rep.address,
              lat: rep.lat,
              lng: rep.lng,
              imageUrl: rep.imageUrl,
              imageBase64: rep.imageBase64,
              authorSchool: rep.authorSchool,
            }),
          });

          if (res.ok && !isHtmlContentType(res)) {
            await removePendingReport(rep.id);
            successCount++;
          }
        } catch (itemErr) {
          console.warn('[OfflineSyncBanner] Report sync deferred:', itemErr);
        }
      }

      await checkPending();
      if (successCount > 0) {
        await syncBootstrap();
        showNotification(`${successCount} ta oflayn hisobot serverga muvaffaqiyatli sinxronlandi!`, 'success');
      }
    } catch (err) {
      console.error('[OfflineSyncBanner] Sync error:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  // If online and nothing pending, don't show banner
  if (isOnline && pendingCount === 0) {
    return null;
  }

  return (
    <aside
      aria-label="Tarmoq holati"
      className="sticky top-0 z-40 eco-glass-vivid border-x-0 border-t-0 border-b border-[#D6A83E]/45 text-[#26352A] px-4 py-2.5 shadow-[0_8px_24px_rgba(38,53,42,0.12)] text-xs"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
          {!isOnline ? (
            <>
              <WifiOff className="w-4 h-4 shrink-0 text-[#8B6545]" />
              <span>
                <b className="text-[#8B6545]">Oflayn Rejim:</b> Internet uzilgan. Ma'lumotlar mahalliy keshdan yuklanmoqda.
              </span>
            </>
          ) : (
            <>
              <CloudUpload className="w-4 h-4 shrink-0 text-[#3F7950]" />
              <span>
                Internet tiklandi. <b className="text-[#3F7950]">{pendingCount} ta</b> oflayn kiritilgan hisobot serverga yuklanishga tayyor.
              </span>
            </>
          )}

          {pendingCount > 0 && (
            <span className="px-2.5 py-0.5 rounded-lg eco-well border-[#D6A83E]/45 font-mono font-bold text-[10.5px] text-[#8B6545] tabular-nums">
              {pendingCount} ta kutmoqda
            </span>
          )}
        </div>

        {pendingCount > 0 && isOnline && (
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="min-h-[40px] px-3.5 py-1.5 eco-btn-neon rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Sinxronlanmoqda...' : 'Hozir yuklash'}</span>
          </button>
        )}
      </div>
    </aside>
  );
};

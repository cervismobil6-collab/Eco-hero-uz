import React, { useRef, useState } from 'react';
import { Sparkles, Send, AlertCircle, Trash2 } from 'lucide-react';
import { RegionalAiAnalystMessage, RegionalCommandSummaryResponse } from '../../../types/eco';
import { ECO_PHOTOS } from '../../../utils/ecoPhotos';
import { Eco3DSurface, EcoMetaLine } from '../../common/Eco3DPrimitives';

interface RegionalAiAnalystSectionProps {
  region: string;
  summary: RegionalCommandSummaryResponse | null;
  onAskAiAnalyst: (payload: {
    question: string;
    history?: { role: 'user' | 'assistant'; text: string }[];
    region?: string;
  }) => Promise<{ success: boolean; reply?: string; modelUsed?: string; generatedAt?: string; error?: string }>;
}

const SUGGESTED_PROMPTS = [
  "Qaysi tuman hozir eng sust ishlayapti va asosiy sababi nimada?",
  "Viloyatda hal qilinmagan xavfli ekologik muammolar qayerda to‘plangan?",
  "Eng faol TOP-5 tuman va maktab koordinatorlari bo‘yicha qisqacha tahlil bering",
  "Keyingi hafta uchun viloyat bo‘ylab aniq ekologik tadbirlar rejasini tuzing",
];

export const RegionalAiAnalystSection: React.FC<RegionalAiAnalystSectionProps> = ({
  region,
  summary,
  onAskAiAnalyst,
}) => {
  const [messages, setMessages] = useState<RegionalAiAnalystMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const sendQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || loading) return;

    const userMsg: RegionalAiAnalystMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: clean,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setErrorMsg(null);
    setLoading(true);

    window.setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, 50);

    try {
      const res = await onAskAiAnalyst({
        question: clean,
        history: nextHistory.slice(-8).map(m => ({ role: m.role, text: m.text })),
        region,
      });

      if (!res.success || !res.reply) {
        setErrorMsg(res.error || 'AI tahlil xizmati hozircha javob bera olmadi.');
        return;
      }

      const aiMsg: RegionalAiAnalystMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: res.reply,
        createdAt: res.generatedAt || new Date().toISOString(),
        modelUsed: res.modelUsed,
      };
      setMessages(prev => [...prev, aiMsg]);
      window.setTimeout(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      }, 60);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 3D AI Analyst Header */}
      <Eco3DSurface tone="vivid" className="text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl eco-photo-frame shrink-0 overflow-hidden">
            <img
              src={ECO_PHOTOS.regionalAi}
              alt={`${region} AI Tahlilchi`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-1 min-w-0">
            <EcoMetaLine
              items={[
                { label: 'AI Tahlilchi', accent: true },
                { label: "Jonli Firebase Ma'lumotlari" },
              ]}
            />
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white truncate">
              {region} — Strategik Ekologik Tahlil Yordamchisi
            </h2>
            <p className="text-xs text-emerald-100/75 max-w-2xl">
              Tabiiy tilda savol bering: tizim viloyatingizdagi {summary?.totals.districtsTotal ?? 0} ta tuman,{' '}
              {summary?.totals.schoolsCount ?? 0} ta maktab va {summary?.totals.totalReports ?? 0} ta muammo statistikasi asosida aniq javob beradi.
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setErrorMsg(null);
            }}
            className="px-3.5 py-2 min-h-[44px] rounded-xl eco-well hover:bg-rose-500/20 text-xs font-bold text-emerald-100 hover:text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Suhbatni tozalash</span>
          </button>
        )}
      </Eco3DSurface>

      {/* Chat & Prompt Container */}
      <Eco3DSurface tone="card" className="flex flex-col">
        {/* Suggested Prompts */}
        <div className="p-3.5 border-b border-emerald-500/15 flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map(prompt => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => sendQuestion(prompt)}
              className="px-3 py-2 min-h-[44px] rounded-xl eco-well eco-pressable text-[11px] font-bold text-emerald-100/85 hover:text-white hover:border-[#00F5A0]/40 transition-all text-left cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Conversation Log */}
        <div ref={scrollRef} className="p-4 space-y-3 min-h-[320px] max-h-[480px] overflow-y-auto">
          {messages.length === 0 && !errorMsg && (
            <div className="py-12 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-[#00F5A0] mx-auto" />
              <div className="text-sm font-black text-white">
                Viloyat faoliyati bo‘yicha savolingizni bering
              </div>
              <p className="text-xs text-emerald-100/70 max-w-md mx-auto">
                Yuqoridagi tezkor savollardan birini bosing yoki pastdagi maydonga o‘zingiz xohlagan savolni yozing.
              </p>
            </div>
          )}

          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#00F5A0] to-[#10B981] text-[#03150D] font-bold'
                    : 'eco-well text-emerald-50'
                }`}
              >
                <div>{msg.text}</div>
                <div
                  className={`text-[10px] mt-1.5 opacity-70 ${
                    msg.role === 'user' ? 'text-[#03150D]' : 'text-emerald-100/60'
                  }`}
                >
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl eco-well border border-emerald-500/25 text-xs font-bold text-[#00F5A0]">
                Viloyat ko‘rsatkichlari tahlil qilinmoqda...
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={e => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-3.5 border-t border-emerald-500/15 flex items-center gap-2.5 eco-glass-subtle"
        >
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Masalan: Qaysi tuman maktablarida faollik oshishi kerak?"
            className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl eco-glass-input text-xs font-semibold outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 min-h-[44px] rounded-xl eco-btn-neon eco-pressable text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Tahlil Qilish</span>
          </button>
        </form>
      </Eco3DSurface>
    </div>
  );
};

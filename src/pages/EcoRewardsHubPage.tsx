import React, { useState } from 'react';
import {
  Award,
  Copy,
  Check,
  Gift,
  Users,
  Sparkles,
  Coins,
  BookOpen,
  Target,
  Recycle,
  Lightbulb,
  Building2,
  ChevronRight,
  Flame,
  Globe,
} from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { useEco } from '../context/EcoContext';
import dailyQuestChestImg from '../assets/images/daily_quest_chest_1795179383259.jpg';
import ecoCoinBadgeImg from '../assets/images/eco_coin_3d_badge_1796305334814.jpg';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
  EcoSectionHeader,
} from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';

export const EcoRewardsHubPage: React.FC = () => {
  const { user, setActiveTab, triggerHaptic, showNotification } = useEco();
  const [copiedLink, setCopiedLink] = useState(false);

  const referralLink = `https://t.me/Ecoheros_bot?start=ref_${user.referralCode || user.uid.slice(-6)}`;

  const handleCopyLink = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(referralLink).catch(() => {});
    }
    triggerHaptic('light');
    setCopiedLink(true);
    showNotification('Taklif havolasi nusxalandi!', 'success');
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  };

  const rewardModules = [
    {
      id: 'referral',
      title: 'Eco Invite',
      subtitle: "Do'stlarni taklif",
      description: "Har bir tasdiqlangan do'st uchun 100 EcoCoin oling.",
      icon: Users,
      color: 'text-[#3F7950]',
      reward: '+100 EC',
      actionText: 'Taklif qilish',
      tabKey: 'referral',
    },
    {
      id: 'quiz',
      title: 'Eco Quiz',
      subtitle: 'Kunlik viktorina',
      description: "Har kuni savollarga javob berib EcoCoin yig'ing.",
      icon: BookOpen,
      color: 'text-[#54AFA0]',
      reward: '+50 EC',
      actionText: 'Boshlash',
      tabKey: 'quiz',
    },
    {
      id: 'missions',
      title: 'Missiyalar',
      subtitle: 'Amaliy vazifalar',
      description: 'Daraxt parvarishi, saralash va eko-topshiriqlar.',
      icon: Target,
      color: 'text-[#D6A83E]',
      reward: '+300 EC',
      actionText: "Ko'rish",
      tabKey: 'tasks',
    },
    {
      id: 'creator',
      title: 'Eco Creator',
      subtitle: 'Ijodiy tanlov',
      description: "Ekologik poster va videoroliklar bilan g'olib bo'ling.",
      icon: Sparkles,
      color: 'text-[#3F7950]',
      reward: '+500 EC',
      actionText: 'Yuborish',
      tabKey: 'creator',
    },
    {
      id: 'recycle',
      title: 'Eco Recycle',
      subtitle: 'Qayta ishlash',
      description: "Plastik va qog'oz topshirib raqamli chek oling.",
      icon: Recycle,
      color: 'text-[#54AFA0]',
      reward: '+Bonus',
      actionText: 'Punktlar',
      tabKey: 'recycle',
    },
    {
      id: 'knowledge',
      title: 'Akademiya',
      subtitle: "O'rgan va ishla",
      description: "Qisqa darslarni ko'ring va testdan o'ting.",
      icon: Flame,
      color: 'text-[#FFD166]',
      reward: '+40 EC',
      actionText: 'Darslar',
      tabKey: 'knowledge',
    },
    {
      id: 'school_battle',
      title: '3 Bosqichli Liga',
      subtitle: 'Tuman · Viloyat',
      description: "Maktabingiz reytingini ko'taring va sovrin yuting.",
      icon: Building2,
      color: 'text-[#D6A83E]',
      reward: 'Kuboklar',
      actionText: 'Reyting',
      tabKey: 'championship',
    },
    {
      id: 'ambassador',
      title: 'Eko-Elchi',
      subtitle: 'Liderlik dasturi',
      description: 'Maktabda eko-jamoa tuzing va faollarni boshqaring.',
      icon: Award,
      color: 'text-[#54AFA0]',
      reward: 'Elchi',
      actionText: 'Ariza',
      tabKey: 'ambassador',
    },
    {
      id: 'innovation',
      title: 'Eko-Startap',
      subtitle: "G'oyalar tanlovi",
      description: 'Ekologik muammoni hal etuvchi loyihangizni yuboring.',
      icon: Lightbulb,
      color: 'text-[#D6A83E]',
      reward: '+3000 EC',
      actionText: 'Yuborish',
      tabKey: 'innovation',
    },
    {
      id: 'market',
      title: 'Eko-Bozor',
      subtitle: "Sovg'alar",
      description: "Yig'ilgan EcoCoinlarni real sovg'alarga almashtiring.",
      icon: Gift,
      color: 'text-[#3F7950]',
      reward: "Sovg'alar",
      actionText: 'Ochish',
      tabKey: 'shop',
    },
  ];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="tv-container mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 space-y-3.5 sm:space-y-4 pb-24 md:pb-8 text-white eco-perf-section"
    >
      {/* Premium Nature Rewards Hub Hero */}
      <motion.section variants={itemVariants}>
        <Eco3DSurface variant="charcoal" className="p-3 sm:p-4 text-white">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 max-w-xl">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-[#8B5A3C]/60 overflow-hidden shrink-0">
                <img
                  src={dailyQuestChestImg}
                  onError={e => {
                    e.currentTarget.src = ECO_PHOTOS.shopBottle;
                  }}
                  alt="Mukofotlar markazi"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <EcoMetaLine items={['Mukofotlar markazi', 'EcoHero', `${rewardModules.length} yo‘nalish`]} className="text-[#E06A59]" />
                <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-balance text-white">
                  Asrang, yig&apos;ing va <span className="text-[#6EE7B7]">sovrin yuting</span>
                </h1>
                <p className="text-[11px] sm:text-xs text-[#D6CEC5] leading-snug">
                  Ekologik vazifalarni bajarib EcoCoin to&apos;plang va maktabingizni chempionatda oldinga olib chiqing.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="bg-[#6D442B] border border-white/15 px-3 py-2 rounded-xl flex items-center gap-2.5 text-white">
                <img
                  src={ecoCoinBadgeImg}
                  alt="EcoCoin"
                  className="w-7 h-7 rounded-full object-cover border border-[#FCD34D]/75 shrink-0"
                />
                <div>
                  <div className="text-[10px] text-[#FCD34D] font-semibold">Balans</div>
                  <div className="text-base font-extrabold font-mono tabular-nums text-white">
                    <AnimatedMetricNumber value={user.ecoCoins} suffix=" EC" />
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('shop')}
                className="min-h-[40px] px-4 py-2 rounded-xl eco-btn-crimson text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Eko-Bozor</span>
              </button>
            </div>
          </div>
        </Eco3DSurface>
      </motion.section>

      {/* Referral Quick Sharing */}
      <motion.section variants={itemVariants}>
        <Eco3DSurface variant="brown" className="p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1E1916]/60 border border-white/15 flex items-center justify-center text-[#6EE7B7] shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white">Do&apos;stingizni taklif qiling</h3>
              <p className="text-[11px] text-white/80">Har bir ro&apos;yxatdan o&apos;tgan do&apos;st uchun +100 EcoCoin</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
            <div className="flex-1 lg:w-64 px-3 py-2 rounded-xl eco-glass-input text-xs font-mono text-white font-bold truncate flex items-center">
              {referralLink}
            </div>
            <button
              onClick={handleCopyLink}
              className="min-h-[40px] px-4 py-2 eco-btn-neon text-xs rounded-xl flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Nusxalandi' : 'Havolani nusxalash'}</span>
            </button>
          </div>
        </Eco3DSurface>
      </motion.section>

      {/* Compact 2-Column Mobile Grid of 3D Reward Modules */}
      <section className="space-y-3">
        <EcoSectionHeader
          variant="charcoal"
          eyebrow="Ekotizim"
          title="Mukofot yo'nalishlari"
          action={
            <span className="text-xs text-[#D6CEC5] tabular-nums font-mono">
              {rewardModules.length} ta modul
            </span>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {rewardModules.map((mod, idx) => {
            const topBorders = ['border-t-[#6EE7B7]', 'border-t-[#E06A59]', 'border-t-[#FFD166]', 'border-t-[#38BDF8]'];
            const iconWells = [
              'bg-[#2D6A42]/85 text-white border border-[#6EE7B7]/35',
              'bg-[#B84233]/85 text-white border border-[#E06A59]/35',
              'bg-[#6D442B]/85 text-[#FFD166] border border-[#FFD166]/35',
              'bg-[#1D6FA5]/85 text-white border border-[#38BDF8]/35',
            ];
            const rewardTags = ['text-[#6EE7B7]', 'text-[#FCA5A5]', 'text-[#FFD166]', 'text-[#7DD3FC]'];
            return (
              <Eco3DSurface
                key={mod.id}
                variant="card"
                interactiveTilt
                className={`group p-3 sm:p-4 flex flex-col justify-between gap-3 h-full min-h-[44px] cursor-pointer border-t-4 ${topBorders[idx % 4]}`}
                role="button"
                tabIndex={0}
                onClick={() => {
                  triggerHaptic('light');
                  setActiveTab(mod.tabKey as any);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerHaptic('light');
                    setActiveTab(mod.tabKey as any);
                  }
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-sm ${iconWells[idx % 4]}`}>
                      <mod.icon className="w-4.5 h-4.5" />
                    </div>
                    <span className={`text-[11px] font-black font-mono tabular-nums ${rewardTags[idx % 4]}`}>
                      {mod.reward}
                    </span>
                  </div>

                  <div>
                    <div className="text-[11px] text-[#CBD5CE] truncate">{mod.subtitle}</div>
                    <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-[#6EE7B7] transition-colors truncate">
                      {mod.title}
                    </h4>
                    <p className="text-[11px] text-[#CBD5CE] line-clamp-2 mt-1 leading-snug">
                      {mod.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs font-bold text-[#6EE7B7]">
                  <span>{mod.actionText}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Eco3DSurface>
            );
          })}
        </div>
      </section>

      {/* Championship Callout */}
      <motion.section variants={itemVariants}>
        <Eco3DSurface variant="green" className="p-3.5 sm:p-4 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-extrabold text-white">3 Bosqichli Liga</h4>
              <p className="text-[11px] sm:text-xs text-white/85">Tuman, viloyat va respublika reytinglarida jonli natijalarni kuzating.</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('championship')}
            className="min-h-[40px] w-full sm:w-auto px-4 py-2 eco-btn-charcoal rounded-xl text-xs cursor-pointer"
          >
            Chempionatga o&apos;tish
          </button>
        </Eco3DSurface>
      </motion.section>
    </motion.div>
  );
};


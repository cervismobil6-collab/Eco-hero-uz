import React, { useState } from 'react';
import { Gift, Target, Trophy } from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { resolveMediaUrl } from '../../utils/api';
import giftLeavesImg from '../../assets/images/home_gift_leaves_1795602395449.webp';
import championshipCupImg from '../../assets/images/home_championship_cup_1795602397115.webp';
import missionTargetImg from '../../assets/images/home_mission_target_1795602397153.webp';
import inviteGiftImg from '../../assets/images/home_invite_gift_1795602416207.webp';

export const EcoGiftLeavesArt: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => {
  const { resolveSiteImage } = useEco();
  const [failed, setFailed] = useState(false);
  const imgSrc = resolveMediaUrl(resolveSiteImage('quickGiftLeavesUrl', giftLeavesImg));
  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-[#061A12] border border-emerald-400/25 shadow-[0_6px_18px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0 ${className}`}
    >
      {failed ? (
        <Gift className="w-7 h-7 text-amber-400" />
      ) : (
        <img
          src={imgSrc}
          alt="Eko-Bozor sovg'alar"
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallbackUsed && e.currentTarget.src !== giftLeavesImg) {
              e.currentTarget.dataset.fallbackUsed = '1';
              e.currentTarget.src = giftLeavesImg;
            } else {
              setFailed(true);
            }
          }}
          className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-300"
        />
      )}
    </div>
  );
};

export const EcoChampionshipTrophyArt: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => {
  const { resolveSiteImage } = useEco();
  const [failed, setFailed] = useState(false);
  const imgSrc = resolveMediaUrl(resolveSiteImage('quickChampionshipCupUrl', championshipCupImg));
  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-[#061D15] border border-amber-400/35 shadow-[0_8px_24px_rgba(245,158,11,0.2)] flex items-center justify-center shrink-0 ${className}`}
    >
      {failed ? (
        <Trophy className="w-10 h-10 text-amber-400" />
      ) : (
        <img
          src={imgSrc}
          alt="EcoHero Chempionat kubogi"
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallbackUsed && e.currentTarget.src !== championshipCupImg) {
              e.currentTarget.dataset.fallbackUsed = '1';
              e.currentTarget.src = championshipCupImg;
            } else {
              setFailed(true);
            }
          }}
          className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-300"
        />
      )}
    </div>
  );
};

export const EcoTargetArt: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => {
  const { resolveSiteImage } = useEco();
  const [failed, setFailed] = useState(false);
  const imgSrc = resolveMediaUrl(resolveSiteImage('quickMissionTargetUrl', missionTargetImg));
  return (
    <div
      className={`relative rounded-xl overflow-hidden bg-[#061A12] border border-emerald-400/30 shadow-[0_6px_16px_rgba(16,185,129,0.2)] flex items-center justify-center shrink-0 ${className}`}
    >
      {failed ? (
        <Target className="w-6 h-6 text-emerald-400" />
      ) : (
        <img
          src={imgSrc}
          alt="Kunlik missiyalar nishoni"
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallbackUsed && e.currentTarget.src !== missionTargetImg) {
              e.currentTarget.dataset.fallbackUsed = '1';
              e.currentTarget.src = missionTargetImg;
            } else {
              setFailed(true);
            }
          }}
          className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-300"
        />
      )}
    </div>
  );
};

export const EcoMiniGiftArt: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => {
  const { resolveSiteImage } = useEco();
  const [failed, setFailed] = useState(false);
  const imgSrc = resolveMediaUrl(resolveSiteImage('quickInviteGiftUrl', inviteGiftImg));
  return (
    <div
      className={`relative rounded-xl overflow-hidden bg-[#061A12] border border-emerald-400/30 shadow-[0_6px_16px_rgba(16,185,129,0.18)] flex items-center justify-center shrink-0 ${className}`}
    >
      {failed ? (
        <Gift className="w-5 h-5 text-emerald-400" />
      ) : (
        <img
          src={imgSrc}
          alt="Do'stlarni taklif bonusi"
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallbackUsed && e.currentTarget.src !== inviteGiftImg) {
              e.currentTarget.dataset.fallbackUsed = '1';
              e.currentTarget.src = inviteGiftImg;
            } else {
              setFailed(true);
            }
          }}
          className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-300"
        />
      )}
    </div>
  );
};

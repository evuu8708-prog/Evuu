import {useState} from 'react';
import {CHARACTERS} from '../data/collegeGameData.ts';
import type {CharacterId} from '../types/game.ts';

interface CharacterPortraitProps {
  characterId: CharacterId;
  size?: 'sm' | 'md' | 'lg';
  isSpeaking?: boolean;
  audioLevel?: number;
}

function MayaSvgPortrait() {
  return (
    <svg viewBox="0 0 160 160" className="w-full h-full" role="img" aria-label="Maya Lin portrait">
      <defs>
        <linearGradient id="mayaBackdrop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B4236" />
          <stop offset="100%" stopColor="#1F262B" />
        </linearGradient>
      </defs>
      <rect width="160" height="160" fill="url(#mayaBackdrop)" />
      <circle cx="125" cy="36" r="42" fill="#F59E0B" opacity="0.16" />

      {/* Hair back */}
      <path d="M40 58 C34 92, 36 122, 48 134 L112 134 C124 122, 126 92, 118 58 Z" fill="#1C191A" />

      {/* Olive corduroy jacket & cream turtleneck */}
      <path d="M24 160 C28 124, 48 112, 80 112 C112 112, 132 124, 136 160 Z" fill="#556347" />
      <path d="M62 112 L80 156 L98 112 Z" fill="#EAE3D5" />
      <rect x="65" y="102" width="30" height="16" rx="5" fill="#E3DAC8" />

      {/* Vintage camera strap */}
      <path d="M46 119 L62 160" stroke="#2B211B" strokeWidth="7" strokeLinecap="round" />
      <path d="M46 119 L62 160" stroke="#C27834" strokeWidth="2.5" strokeLinecap="round" />

      {/* Neck & Face */}
      <rect x="70" y="92" width="20" height="16" rx="6" fill="#E7BEA0" />
      <path d="M51 64 C51 42, 109 42, 109 64 C109 88, 97 101, 80 101 C63 101, 51 88, 51 64 Z" fill="#F0CBB0" />

      {/* Eyes & knowing smile */}
      <path d="M61 62 Q67 58 72 61" fill="none" stroke="#1E1A1B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M88 61 Q93 58 99 62" fill="none" stroke="#1E1A1B" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="67" cy="69" rx="3.4" ry="3.6" fill="#291E19" />
      <ellipse cx="93" cy="69" rx="3.4" ry="3.6" fill="#291E19" />
      <circle cx="68.2" cy="67.7" r="1.1" fill="#FFFFFF" />
      <circle cx="94.2" cy="67.7" r="1.1" fill="#FFFFFF" />

      <path d="M80 71 L79 79 L82 80" fill="none" stroke="#B68567" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M71 87 Q80 92 90 85" fill="none" stroke="#8C483F" strokeWidth="2.5" strokeLinecap="round" />

      {/* Curtain bangs & tousled bob */}
      <path
        d="M46 68 C45 37, 64 28, 81 29 C100 30, 115 41, 113 68 C105 53, 94 48, 82 51 C70 48, 57 54, 46 68 Z"
        fill="#1C191A"
      />
      <path d="M60 44 Q74 37 86 43" fill="none" stroke="#3F393A" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function CharacterPortrait({
  characterId,
  size = 'md',
  isSpeaking = false,
  audioLevel = 0,
}: CharacterPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const char = CHARACTERS[characterId];
  const dim =
    size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-28 h-28 md:w-32 md:h-32' : 'w-16 h-16';

  const ringScale = isSpeaking ? 1 + Math.min(0.14, audioLevel * 0.16) : 1;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0">
      {isSpeaking && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl border-2 transition-transform duration-100"
          style={{
            borderColor: char.accentHex,
            transform: `scale(${ringScale})`,
            opacity: 0.75,
          }}
        />
      )}
      <div
        className={`${dim} rounded-2xl overflow-hidden border border-white/15 bg-[#1B2432] relative`}
      >
        {characterId === 'maya' ? (
          <MayaSvgPortrait />
        ) : char.portraitUrl && !imgFailed ? (
          <img
            src={char.portraitUrl}
            alt={char.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center font-display text-xl font-semibold text-white"
            style={{backgroundColor: `${char.accentHex}33`}}
          >
            {char.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)}
          </div>
        )}
      </div>
    </div>
  );
}

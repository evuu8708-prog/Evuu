import type {PlayerAppearance} from '../types/game.ts';

interface StudentAvatarProps {
  appearance: PlayerAppearance;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SKIN_TONES = [
  {id: 'porcelain', label: 'Fair', hex: '#F3D2BE'},
  {id: 'sand', label: 'Warm', hex: '#DFB18D'},
  {id: 'olive', label: 'Olive', hex: '#C68E64'},
  {id: 'chestnut', label: 'Brown', hex: '#8D583B'},
  {id: 'espresso', label: 'Deep', hex: '#593322'},
];

export const HAIR_COLORS = [
  {id: 'espresso', label: 'Espresso', hex: '#2A1D19'},
  {id: 'chestnut', label: 'Chestnut', hex: '#5A3525'},
  {id: 'auburn', label: 'Auburn', hex: '#8B3E26'},
  {id: 'honey', label: 'Honey', hex: '#C8964B'},
  {id: 'raven', label: 'Raven', hex: '#14171F'},
];

export const OUTFIT_COLORS = [
  {id: 'emerald', label: 'Waverly Green', hex: '#1B5E46'},
  {id: 'amber', label: 'Autumn Ochre', hex: '#B45309'},
  {id: 'navy', label: 'Campus Navy', hex: '#1E3A5F'},
  {id: 'burgundy', label: 'Burgundy', hex: '#7F1D3A'},
];

export function StudentAvatar({appearance, size = 'md', className = ''}: StudentAvatarProps) {
  const dim = size === 'sm' ? 'w-11 h-11' : size === 'lg' ? 'w-36 h-36' : 'w-20 h-20';
  const {skinTone, hairStyle, hairColor, outfitStyle, outfitColor, accessory} = appearance;

  return (
    <div
      className={`${dim} rounded-xl overflow-hidden bg-[#1D2736] border border-white/15 shrink-0 ${className}`}
      aria-label="Customized student avatar"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="studentBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#263345" />
            <stop offset="100%" stopColor="#161E29" />
          </linearGradient>
        </defs>
        <rect width="120" height="120" fill="url(#studentBg)" />

        {/* Subtle warm campus window light */}
        <circle cx="96" cy="24" r="28" fill="#F59E0B" opacity="0.12" />

        {/* Back hair for ponytail or bob */}
        {hairStyle === 'ponytail' && (
          <path d="M40 42 C24 52, 22 80, 32 95 C42 84, 44 65, 45 50 Z" fill={hairColor} />
        )}
        {hairStyle === 'bob' && (
          <path d="M32 45 C28 68, 30 88, 38 92 L82 92 C90 88, 92 68, 88 45 Z" fill={hairColor} />
        )}

        {/* Shoulders / Outfit */}
        <path
          d="M22 120 C24 94, 40 86, 60 86 C80 86, 96 94, 98 120 Z"
          fill={outfitColor}
        />

        {/* Outfit details */}
        {outfitStyle === 'hoodie' && (
          <>
            <path d="M42 87 Q60 98 78 87" fill="none" stroke="#000000" strokeOpacity="0.22" strokeWidth="3" />
            <line x1="53" y1="95" x2="53" y2="112" stroke="#F5F2EB" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <line x1="67" y1="95" x2="67" y2="112" stroke="#F5F2EB" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          </>
        )}
        {outfitStyle === 'cardigan' && (
          <>
            <path d="M49 87 L60 112 L71 87 Z" fill="#F3EFE6" />
            <line x1="60" y1="100" x2="60" y2="120" stroke="#18181B" strokeOpacity="0.25" strokeWidth="1.5" />
          </>
        )}
        {outfitStyle === 'jacket' && (
          <>
            <path d="M51 87 L60 116 L69 87 Z" fill="#E5E0D5" />
            <path d="M42 89 L52 104 L46 108" fill="none" stroke="#000000" strokeOpacity="0.25" strokeWidth="2" />
            <path d="M78 89 L68 104 L74 108" fill="none" stroke="#000000" strokeOpacity="0.25" strokeWidth="2" />
          </>
        )}
        {outfitStyle === 'sweater' && (
          <path d="M46 87 Q60 95 74 87" fill="none" stroke="#F5F2EB" strokeOpacity="0.45" strokeWidth="3" />
        )}

        {/* Neck */}
        <rect x="52" y="72" width="16" height="19" rx="7" fill={skinTone} />
        <path d="M52 76 Q60 82 68 76" fill="#000000" opacity="0.12" />

        {/* Ears */}
        <circle cx="37" cy="57" r="5" fill={skinTone} />
        <circle cx="83" cy="57" r="5" fill={skinTone} />

        {/* Face */}
        <path
          d="M38 51 C38 34, 82 34, 82 51 C82 69, 73 79, 60 79 C47 79, 38 69, 38 51 Z"
          fill={skinTone}
        />

        {/* Eyes & Brows */}
        <path d="M46 47 Q51 44 55 46" fill="none" stroke={hairColor} strokeWidth="2.1" strokeLinecap="round" />
        <path d="M65 46 Q69 44 74 47" fill="none" stroke={hairColor} strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="50.5" cy="53" r="2.6" fill="#1F242D" />
        <circle cx="69.5" cy="53" r="2.6" fill="#1F242D" />
        <circle cx="51.4" cy="52" r="0.9" fill="#FFFFFF" />
        <circle cx="70.4" cy="52" r="0.9" fill="#FFFFFF" />

        {/* Nose & Warm Smile */}
        <path d="M60 54 L59 61 L62 62" fill="none" stroke="#000000" strokeOpacity="0.2" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M53 67 Q60 72 67 67" fill="none" stroke="#6B342A" strokeWidth="2" strokeLinecap="round" />

        {/* Front Hair Styles */}
        {hairStyle === 'swept' && (
          <path
            d="M36 53 C35 32, 52 24, 68 27 C81 29, 86 40, 83 52 C78 40, 68 38, 56 41 C47 43, 41 46, 36 53 Z"
            fill={hairColor}
          />
        )}
        {hairStyle === 'curly' && (
          <path
            d="M35 52 C32 41, 38 30, 48 27 C55 21, 68 22, 74 28 C84 30, 88 41, 84 52 C79 44, 72 41, 65 43 C58 38, 49 40, 43 44 Z"
            fill={hairColor}
          />
        )}
        {hairStyle === 'bob' && (
          <path
            d="M35 52 C35 30, 50 24, 60 24 C72 24, 85 32, 85 52 C78 42, 69 38, 60 39 C51 38, 42 42, 35 52 Z"
            fill={hairColor}
          />
        )}
        {hairStyle === 'buzz' && (
          <path
            d="M38 48 C38 30, 82 30, 82 48 C76 38, 44 38, 38 48 Z"
            fill={hairColor}
          />
        )}
        {hairStyle === 'ponytail' && (
          <path
            d="M37 51 C36 31, 50 25, 62 26 C75 26, 84 35, 83 51 C77 41, 67 37, 56 38 C47 39, 42 43, 37 51 Z"
            fill={hairColor}
          />
        )}

        {/* Accessories */}
        {accessory === 'glasses' && (
          <g stroke="#292524" strokeWidth="1.9" fill="none">
            <rect x="42" y="48" width="15" height="11" rx="4" fill="#FFFFFF" fillOpacity="0.12" />
            <rect x="63" y="48" width="15" height="11" rx="4" fill="#FFFFFF" fillOpacity="0.12" />
            <line x1="57" y1="53" x2="63" y2="53" />
          </g>
        )}
        {accessory === 'headphones' && (
          <g>
            <path d="M35 55 C33 25, 87 25, 85 55" fill="none" stroke="#D4D4D8" strokeWidth="4" strokeLinecap="round" />
            <rect x="31" y="48" width="8" height="15" rx="4" fill="#3F3F46" stroke="#E4E4E7" strokeWidth="1.2" />
            <rect x="81" y="48" width="8" height="15" rx="4" fill="#3F3F46" stroke="#E4E4E7" strokeWidth="1.2" />
          </g>
        )}
        {accessory === 'beanie' && (
          <g>
            <path d="M36 42 C38 22, 82 22, 84 42 Z" fill="#B45309" />
            <rect x="34" y="37" width="52" height="9" rx="4" fill="#92400E" />
          </g>
        )}
      </svg>
    </div>
  );
}

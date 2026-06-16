import type { Sticker } from '../../types/database';
import { cn } from '../../utils/cn';

interface StickerCardProps {
  sticker: Sticker;
  compact?: boolean;
  className?: string;
}

const positions: Record<string, string> = {
  'Goleiro': 'GK',
  'Defensor': 'DEF',
  'Lateral': 'LAT',
  'Volante': 'VOL',
  'Meio-campo': 'MID',
  'Atacante': 'ATA',
};

export function StickerCard({ sticker, compact, className }: StickerCardProps) {
  if (compact) {
    return (
      <div className={cn(
        'relative bg-gradient-to-b from-[#012169] to-[#001040] rounded-xl overflow-hidden border-2 border-[#FEDD00]/40',
        'shadow-lg cursor-pointer hover:scale-105 transition-transform duration-200',
        className
      )}>
        {/* Header */}
        <div className="bg-gradient-to-r from-[#009739] to-[#007a2e] px-2 py-1 flex items-center justify-between">
          <span className="text-[#FEDD00] text-[9px] font-bold uppercase tracking-wider truncate">
            {sticker.team}
          </span>
          {sticker.shirt_number && (
            <span className="text-white text-[9px] font-bold">#{sticker.shirt_number}</span>
          )}
        </div>

        {/* Image */}
        <div className="relative h-28 bg-gradient-to-b from-[#012169]/50 to-transparent">
          {sticker.image_url ? (
            <img
              src={sticker.image_url}
              alt={sticker.athlete_name}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl">⚽</div>
          )}
        </div>

        {/* Info */}
        <div className="p-2 text-center">
          <p className="text-white font-bold text-xs leading-tight truncate">{sticker.athlete_name}</p>
          <p className="text-[#FEDD00] text-[9px]">{positions[sticker.position] || sticker.position}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'relative bg-gradient-to-b from-[#012169] to-[#001040] rounded-2xl overflow-hidden',
      'border-2 border-[#FEDD00]/50 shadow-xl',
      className
    )}>
      {/* Decorative stars */}
      <div className="absolute top-2 left-2 text-[#FEDD00]/20 text-xs">★ ★ ★</div>
      <div className="absolute top-2 right-2 text-[#FEDD00]/20 text-xs">★ ★ ★</div>

      {/* Header */}
      <div className="bg-gradient-to-r from-[#009739] to-[#007a2e] px-4 py-2 flex items-center justify-between">
        <span className="text-[#FEDD00] text-sm font-bold uppercase tracking-wider">{sticker.team}</span>
        {sticker.shirt_number && (
          <span className="text-white font-bold">#{sticker.shirt_number}</span>
        )}
      </div>

      {/* Image */}
      <div className="relative h-64 bg-gradient-to-b from-blue-900/30 to-transparent">
        {sticker.image_url ? (
          <img
            src={sticker.image_url}
            alt={sticker.athlete_name}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-8xl">⚽</span>
          </div>
        )}
        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Gold separator */}
      <div className="h-0.5 bg-gradient-to-r from-transparent via-[#FEDD00] to-transparent" />

      {/* Info */}
      <div className="p-4 text-center space-y-1">
        <p className="text-[#FEDD00] font-extrabold text-xl tracking-wide uppercase">
          {sticker.athlete_name}
        </p>
        <p className="text-white/70 text-sm">{sticker.position}</p>
        {sticker.description && (
          <p className="text-white/50 text-xs mt-2 line-clamp-2">{sticker.description}</p>
        )}
      </div>

      {/* Bottom shine */}
      <div className="h-1 bg-gradient-to-r from-[#009739] via-[#FEDD00] to-[#012169]" />
    </div>
  );
}

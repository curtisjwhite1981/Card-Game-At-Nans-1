import React from 'react';
import {
  cardAccessibleName,
  PlayingCard as PlayingCardModel,
  Suit,
  SUIT_META,
} from '../game/types';
import { isAceOfHearts, isTrumpCard } from '../game/auction120s/cards';
import { Check } from 'lucide-react';

interface SuitPipProps {
  suit: Suit;
  className?: string;
}

export const SuitPip: React.FC<SuitPipProps> = ({ suit, className = 'w-4 h-4' }) => {
  if (suit === 'spades') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2C9.5 6.4 4 10.1 4 14.3 4 17.1 6.1 19 8.7 19c1.4 0 2.5-.6 3.1-1.6l-.9 3.6h2.2l-.9-3.6c.6 1 1.7 1.6 3.1 1.6 2.6 0 4.7-1.9 4.7-4.7C20 10.1 14.5 6.4 12 2z" />
      </svg>
    );
  }
  if (suit === 'hearts') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 21s-7.8-4.9-9.4-9.8C1.5 7.7 3.7 4 7.4 4c2 0 3.6 1.1 4.6 2.7C13 5.1 14.6 4 16.6 4c3.7 0 5.9 3.7 4.8 7.2C19.8 16.1 12 21 12 21z" />
      </svg>
    );
  }
  if (suit === 'diamonds') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2.2 20 12l-8 9.8L4 12 12 2.2z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.8a4.2 4.2 0 0 0-3.7 6.2 4.2 4.2 0 0 0-4.9 4.1 4.2 4.2 0 0 0 6.8 3.3l-.9 4.6h5.4l-.9-4.6a4.2 4.2 0 0 0 6.8-3.3 4.2 4.2 0 0 0-4.9-4.1A4.2 4.2 0 0 0 12 2.8z" />
    </svg>
  );
};

interface PlayingCardProps {
  card: PlayingCardModel;
  trump?: Suit | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  selectable?: boolean;
  legal?: boolean;
  dimmed?: boolean;
  highlightWinner?: boolean;
  onClick?: () => void;
  ariaLabelSuffix?: string;
}

const SIZE_CLASSES: Record<NonNullable<PlayingCardProps['size']>, string> = {
  xs: 'w-11 h-[62px] text-xs rounded-md',
  sm: 'w-14 h-[80px] sm:w-16 sm:h-[92px] text-sm rounded-lg',
  md: 'w-[68px] h-[98px] sm:w-[78px] sm:h-[112px] text-base rounded-lg',
  lg: 'w-[74px] h-[108px] sm:w-[88px] sm:h-[126px] md:w-[96px] md:h-[138px] text-lg rounded-xl',
};

export const PlayingCardView: React.FC<PlayingCardProps> = ({
  card,
  trump = null,
  size = 'md',
  selected = false,
  selectable = false,
  legal = true,
  dimmed = false,
  highlightWinner = false,
  onClick,
  ariaLabelSuffix,
}) => {
  const meta = SUIT_META[card.suit];
  const isRed = meta.isRed;
  const trumpCard = trump ? isTrumpCard(card, trump) : false;
  const aceHearts = isAceOfHearts(card);

  const labelParts = [cardAccessibleName(card)];
  if (trumpCard && trump) {
    labelParts.push(aceHearts && trump !== 'hearts' ? '(trump, always trump)' : '(trump)');
  }
  if (selected) labelParts.push('selected');
  if (!legal) labelParts.push('not legal right now');
  if (ariaLabelSuffix) labelParts.push(ariaLabelSuffix);

  const interactive = typeof onClick === 'function';
  const baseClass = [
    'relative select-none border transition-transform duration-150 flex flex-col justify-between text-left shrink-0',
    SIZE_CLASSES[size],
    isRed ? 'text-[#9F2A22]' : 'text-[#1E1916]',
    selected
      ? 'bg-[#FFF9EA] border-[#1B3B2B] ring-2 ring-[#C8862B] -translate-y-2.5 shadow-lg'
      : highlightWinner
        ? 'bg-[#FFFDF8] border-[#C8862B] ring-2 ring-[#C8862B] shadow-md'
        : trumpCard && legal && selectable
          ? 'bg-[#FFFDF8] border-[#1B3B2B]/60 shadow-sm'
          : 'bg-[#FFFDF8] border-[#C9BC9E] shadow-sm',
    dimmed && !selected ? 'opacity-50 saturate-50' : '',
    interactive
      ? 'cursor-pointer focus-visible:outline-3 focus-visible:outline-[#C8862B] focus-visible:outline-offset-2 active:scale-[0.98]'
      : '',
    selectable && legal && !selected ? 'hover:-translate-y-1' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {/* Top-left rank & suit corner */}
      <div className="flex flex-col items-center leading-none pt-1 pl-1 w-fit">
        <span className="font-display font-bold tracking-tight tabular-nums leading-none">
          {card.rank}
        </span>
        <SuitPip
          suit={card.suit}
          className={
            size === 'xs'
              ? 'w-2.5 h-2.5 mt-0.5'
              : size === 'sm'
                ? 'w-3 h-3 mt-0.5'
                : 'w-3.5 h-3.5 mt-0.5'
          }
        />
      </div>

      {/* Selected indicator (shape + icon, not color alone) */}
      {selected && (
        <span
          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#1B3B2B] text-[#F6EFE2] flex items-center justify-center shadow"
          aria-hidden="true"
        >
          <Check className="w-3 h-3 stroke-[3]" />
        </span>
      )}

      {/* Subtle trump star mark in top-right corner when trump active */}
      {!selected && trumpCard && size !== 'xs' && (
        <span
          className="absolute top-1 right-1.5 text-[10px] font-bold tracking-tight text-[#1B3B2B]/80"
          aria-hidden="true"
          title="Trump card"
        >
          T
        </span>
      )}

      {/* Center large suit pip */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <SuitPip
          suit={card.suit}
          className={
            size === 'xs'
              ? 'w-4 h-4 opacity-90'
              : size === 'sm'
                ? 'w-6 h-6 opacity-90'
                : size === 'md'
                  ? 'w-8 h-8 opacity-90'
                  : 'w-10 h-10 opacity-95'
          }
        />
      </div>

      {/* Bottom-right inverted corner */}
      {size !== 'xs' && (
        <div className="flex flex-col items-center leading-none pb-1 pr-1 ml-auto rotate-180 w-fit">
          <span className="font-display font-bold tracking-tight tabular-nums leading-none text-[0.78em]">
            {card.rank}
          </span>
          <SuitPip suit={card.suit} className="w-2.5 h-2.5 mt-0.5" />
        </div>
      )}
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={labelParts.join(' ')}
        aria-pressed={selectable ? selected : undefined}
        className={baseClass}
      >
        {content}
      </button>
    );
  }

  return (
    <div role="img" aria-label={labelParts.join(' ')} className={baseClass}>
      {content}
    </div>
  );
};

interface CardBackProps {
  size?: 'xs' | 'sm' | 'md';
  label?: string;
}

export const CardBack: React.FC<CardBackProps> = ({ size = 'sm', label = 'Face-down card' }) => {
  const cls =
    size === 'xs'
      ? 'w-7 h-10 rounded'
      : size === 'sm'
        ? 'w-10 h-[58px] sm:w-11 sm:h-[64px] rounded-md'
        : 'w-14 h-[80px] rounded-lg';
  return (
    <div
      role="img"
      aria-label={label}
      className={`${cls} card-back-pattern border border-[#D8B67A]/55 shadow-sm p-1 shrink-0`}
    >
      <div className="w-full h-full border border-[#D8B67A]/35 rounded-sm" />
    </div>
  );
};

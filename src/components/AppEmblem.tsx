import React from 'react';

interface AppEmblemProps {
  className?: string;
}

/**
 * Exact 5-card fan emblem WHEN SPADES ARE TRUMP:
 * 5♠, J♠, A♥, A♠, K♠ (strongest first, left to right).
 * The 3rd card is intentionally the red Ace of Hearts.
 */
export const AppEmblem: React.FC<AppEmblemProps> = ({ className = 'w-12 h-12' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 160 160"
      className={className}
      role="img"
      aria-label="04 Card Game At Nans emblem: 5 of Spades, Jack of Spades, Ace of Hearts, Ace of Spades, and King of Spades"
    >
      <defs>
        <path
          id="emblem-spade"
          d="M0-14 C4-7 12-3 12 4 C12 9 8 12 4 12 C2 12 1 11 0.8 10 L3.5 16 L-3.5 16 L-0.8 10 C-1 11 -2 12 -4 12 C-8 12 -12 9 -12 4 C-12-3 -4-7 0-14Z"
        />
        <path
          id="emblem-heart"
          d="M0 14 C-11 6 -13 0 -13-5 C-13-10 -9-13 -4.8-13 C-2.2-13 -0.6-11.4 0-9.6 C0.6-11.4 2.2-13 4.8-13 C9-13 13-10 13-5 C13 0 11 6 0 14Z"
        />
      </defs>
      <rect width="160" height="160" rx="30" fill="#1B3B2B" />
      <rect
        x="7"
        y="7"
        width="146"
        height="146"
        rx="24"
        fill="none"
        stroke="#D8B67A"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      {/* 5S */}
      <g transform="translate(80 124) rotate(-26) translate(-21 -84)">
        <rect width="42" height="62" rx="4.5" fill="#FCF8EE" stroke="#C8B99D" strokeWidth="1.2" />
        <text x="5" y="14" fontFamily="Georgia, serif" fontSize="12" fontWeight="700" fill="#181615">
          5
        </text>
        <use href="#emblem-spade" transform="translate(8 21) scale(0.32)" fill="#181615" />
      </g>
      {/* JS */}
      <g transform="translate(80 124) rotate(-13) translate(-21 -87)">
        <rect width="42" height="62" rx="4.5" fill="#FCF8EE" stroke="#C8B99D" strokeWidth="1.2" />
        <text x="5" y="14" fontFamily="Georgia, serif" fontSize="12" fontWeight="700" fill="#181615">
          J
        </text>
        <use href="#emblem-spade" transform="translate(8 21) scale(0.32)" fill="#181615" />
      </g>
      {/* AH - intentional 3rd highest card */}
      <g transform="translate(80 124) rotate(0) translate(-21 -90)">
        <rect width="42" height="62" rx="4.5" fill="#FFFDF8" stroke="#9F2A22" strokeWidth="1.5" />
        <text x="4.5" y="14" fontFamily="Georgia, serif" fontSize="12" fontWeight="700" fill="#9F2A22">
          A
        </text>
        <use href="#emblem-heart" transform="translate(8.5 21) scale(0.32)" fill="#9F2A22" />
        <use href="#emblem-heart" transform="translate(21 37) scale(0.65)" fill="#9F2A22" />
      </g>
      {/* AS */}
      <g transform="translate(80 124) rotate(13) translate(-21 -87)">
        <rect width="42" height="62" rx="4.5" fill="#FCF8EE" stroke="#C8B99D" strokeWidth="1.2" />
        <text x="5" y="14" fontFamily="Georgia, serif" fontSize="12" fontWeight="700" fill="#181615">
          A
        </text>
        <use href="#emblem-spade" transform="translate(8.5 21) scale(0.32)" fill="#181615" />
      </g>
      {/* KS */}
      <g transform="translate(80 124) rotate(26) translate(-21 -84)">
        <rect width="42" height="62" rx="4.5" fill="#FCF8EE" stroke="#C8B99D" strokeWidth="1.2" />
        <text x="5" y="14" fontFamily="Georgia, serif" fontSize="12" fontWeight="700" fill="#181615">
          K
        </text>
        <use href="#emblem-spade" transform="translate(8.5 21) scale(0.32)" fill="#181615" />
        <use href="#emblem-spade" transform="translate(21 37) scale(0.62)" fill="#181615" />
      </g>
      <text
        x="80"
        y="141"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="12"
        fontWeight="700"
        letterSpacing="2"
        fill="#F6EFE2"
      >
        NANS
      </text>
    </svg>
  );
};

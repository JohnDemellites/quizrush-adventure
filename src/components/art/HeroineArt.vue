<template>
  <svg class="art" viewBox="0 0 200 220" role="img" aria-label="Young Filipino heroine holding a star wand">
    <defs>
      <linearGradient id="heroine-dress" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffb3d4" />
        <stop offset="1" stop-color="#e0568f" />
      </linearGradient>
      <radialGradient id="heroine-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.9" />
        <stop offset="1" stop-color="#ffe9a8" stop-opacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="100" cy="207" rx="54" ry="10" fill="rgba(0,0,0,0.3)" />

    <path d="M70 96 q-26 50 -10 92 q40 12 80 0 q16 -42 -10 -92 z" fill="#7a3d9a" />
    <path d="M78 150 q22 18 44 0 l8 38 q-30 12 -60 0 z" fill="url(#heroine-dress)" />

    <rect x="84" y="168" width="12" height="26" rx="6" fill="#f6c89f" />
    <rect x="104" y="168" width="12" height="26" rx="6" fill="#f6c89f" />
    <ellipse cx="90" cy="196" rx="13" ry="8" fill="#5a2a78" />
    <ellipse cx="110" cy="196" rx="13" ry="8" fill="#5a2a78" />

    <path d="M74 96 q26 -12 52 0 q8 28 2 52 q-28 10 -56 0 q-6 -24 2 -52z" fill="url(#heroine-dress)" />
    <path d="M88 100 q12 10 24 0 q-2 16 -12 20 q-10 -4 -12 -20z" fill="#fff7e6" opacity="0.75" />
    <rect x="72" y="140" width="56" height="12" rx="6" fill="var(--gold)" />

    <rect x="56" y="104" width="14" height="40" rx="7" fill="#f0a0c4" transform="rotate(16 63 124)" />
    <circle cx="58" cy="146" r="9" fill="#f6c89f" />

    <rect x="128" y="88" width="14" height="44" rx="7" fill="#f4b0cc" transform="rotate(-22 135 110)" />
    <circle cx="150" cy="88" r="10" fill="#f6c89f" />

    <g>
      <circle cx="164" cy="48" r="36" fill="url(#heroine-glow)" />
      <rect x="148" y="70" width="8" height="28" rx="4" fill="#c9a227" transform="rotate(-18 152 84)" />
      <polygon points="164,18 170,36 190,36 174,48 180,66 164,54 148,66 154,48 138,36 158,36" fill="#ffe9a8" stroke="#e39b1b" stroke-width="2" />
    </g>

    <circle cx="100" cy="64" r="33" fill="#f6c89f" />
    <path d="M66 70 q2 -42 34 -44 q32 2 34 44 q-8 -8 -16 -6 q4 28 -6 46 q-6 -22 -12 -28 q-6 8 -12 28 q-10 -18 -6 -46 q-8 -2 -16 6z" fill="#3a2158" />
    <path d="M70 58 q30 -16 60 0" stroke="#ff8fb8" stroke-width="7" fill="none" stroke-linecap="round" />
    <circle cx="78" cy="62" r="5" fill="#ff8fb8" />

    <ellipse cx="88" cy="66" rx="7" ry="9" fill="#fff" />
    <ellipse cx="112" cy="66" rx="7" ry="9" fill="#fff" />
    <circle cx="89" cy="68" r="4.4" fill="#241240" />
    <circle cx="113" cy="68" r="4.4" fill="#241240" />
    <circle cx="90.6" cy="66" r="1.6" fill="#fff" />
    <circle cx="114.6" cy="66" r="1.6" fill="#fff" />
    <path d="M90 82 q10 9 20 0" stroke="#8a4b2a" stroke-width="3.5" fill="none" stroke-linecap="round" />
    <circle cx="78" cy="78" r="5" fill="#ff9aa8" opacity="0.6" />
    <circle cx="122" cy="78" r="5" fill="#ff9aa8" opacity="0.6" />
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>

<template>
  <svg class="art" viewBox="0 0 200 220" role="img" aria-label="Tikbalang, a tall creature with a horse head">
    <defs>
      <linearGradient id="tik-coat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7a5234" />
        <stop offset="1" stop-color="#4a2f1c" />
      </linearGradient>
    </defs>

    <ellipse cx="100" cy="208" rx="50" ry="9" fill="rgba(0,0,0,0.32)" />

    <!-- long legs -->
    <path d="M88 142 l-8 42 l-4 18" stroke="url(#tik-coat)" stroke-width="16" fill="none" stroke-linecap="round" />
    <path d="M112 142 l10 42 l2 18" stroke="url(#tik-coat)" stroke-width="16" fill="none" stroke-linecap="round" />
    <ellipse cx="74" cy="200" rx="14" ry="8" fill="#241240" />
    <ellipse cx="126" cy="200" rx="14" ry="8" fill="#241240" />

    <!-- torso -->
    <path d="M78 84 q22 -10 44 0 q10 32 4 62 q-26 10 -52 0 q-6 -30 4 -62z" fill="url(#tik-coat)" />
    <path d="M90 100 q10 6 20 0 q2 18 -10 26 q-12 -8 -10 -26z" fill="#9c6c45" opacity="0.6" />
    <path d="M80 140 q20 8 40 0 l0 8 q-20 8 -40 0z" fill="#3a2514" />

    <!-- long arms -->
    <path d="M80 92 l-26 32 l-10 26" stroke="url(#tik-coat)" stroke-width="14" fill="none" stroke-linecap="round" />
    <path d="M120 92 l28 30 l12 24" stroke="url(#tik-coat)" stroke-width="14" fill="none" stroke-linecap="round" />
    <g stroke="#2d1a0f" stroke-width="3" stroke-linecap="round">
      <path d="M44 150 l-6 10 M40 148 l-10 6 M38 142 l-11 1" />
      <path d="M160 148 l6 10 M164 146 l10 6 M164 140 l11 1" />
    </g>

    <!-- mane -->
    <path d="M70 76 q30 -20 60 0 q10 -34 -30 -40 q-40 6 -30 40z" fill="#241a12" />
    <path d="M128 48 q22 -12 26 10 q-14 -8 -26 -2z" fill="#241a12" />

    <!-- horse head -->
    <g>
      <path d="M86 20 l-6 -18 l16 10z" fill="#5a3a22" />
      <path d="M118 20 l8 -18 l-18 10z" fill="#5a3a22" />
      <path
        d="M100 14 q28 0 30 28 q2 20 -6 28 q-6 20 -24 22 q-18 -2 -24 -22 q-8 -8 -6 -28 q2 -28 30 -28z"
        fill="#6b4529"
      />
      <path d="M86 62 q14 10 28 0 q4 16 -14 22 q-18 -6 -14 -22z" fill="#8a5c36" />
      <ellipse cx="94" cy="76" rx="3.4" ry="4.6" fill="#2d1a0f" />
      <ellipse cx="106" cy="76" rx="3.4" ry="4.6" fill="#2d1a0f" />
      <ellipse cx="86" cy="44" rx="8" ry="9" fill="#ffe9a8" />
      <ellipse cx="114" cy="44" rx="8" ry="9" fill="#ffe9a8" />
      <circle cx="86" cy="45" r="4" fill="#241240" />
      <circle cx="114" cy="45" r="4" fill="#241240" />
      <circle cx="87.4" cy="43" r="1.5" fill="#fff" />
      <circle cx="115.4" cy="43" r="1.5" fill="#fff" />
      <path d="M90 88 q10 6 20 0" stroke="#2d1a0f" stroke-width="3" fill="none" stroke-linecap="round" />
    </g>

    <!-- pipe smoke curls -->
    <circle cx="150" cy="86" r="4" fill="#ffe9a8" opacity="0.4" />
    <circle cx="160" cy="70" r="3" fill="#ffe9a8" opacity="0.3" />
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>

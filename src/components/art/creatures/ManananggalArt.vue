<template>
  <svg class="art" viewBox="0 0 200 220" role="img" aria-label="Manananggal, a winged creature with a split body">
    <defs>
      <linearGradient id="mg-wing" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#5a1d46" />
        <stop offset="1" stop-color="#2a0f28" />
      </linearGradient>
      <linearGradient id="mg-robe" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffd0e4" />
        <stop offset="1" stop-color="#d06b96" />
      </linearGradient>
    </defs>

    <ellipse cx="100" cy="208" rx="34" ry="7" fill="rgba(0,0,0,0.28)" />

    <!-- wings -->
    <path
      d="M78 86 q-46 -26 -66 6 q16 -4 24 2 q-14 8 -16 24 q16 -10 26 -4 q-8 12 -4 26 q18 -22 40 -24z"
      fill="url(#mg-wing)"
      stroke="#7d2a5f"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path
      d="M122 86 q46 -26 66 6 q-16 -4 -24 2 q14 8 16 24 q-16 -10 -26 -4 q8 12 4 26 q-18 -22 -40 -24z"
      fill="url(#mg-wing)"
      stroke="#7d2a5f"
      stroke-width="2"
      stroke-linejoin="round"
    />

    <!-- torn lower half, floating below -->
    <path d="M86 168 q14 10 28 0 q6 18 -14 28 q-20 -10 -14 -28z" fill="#d06b96" opacity="0.5" />

    <!-- upper torso -->
    <path d="M80 82 q20 -10 40 0 q10 34 2 64 q-22 10 -44 0 q-8 -30 2 -64z" fill="url(#mg-robe)" />
    <path d="M78 140 q22 14 44 0 q-4 10 -10 14 q-12 -10 -24 0 q-6 -4 -10 -14z" fill="#8c2a55" opacity="0.5" />
    <path d="M92 96 q8 6 16 0 q2 16 -8 24 q-10 -8 -8 -24z" fill="#fff7e6" opacity="0.6" />

    <!-- arms -->
    <path d="M82 92 l-22 28 l-4 18" stroke="#e59ac0" stroke-width="13" fill="none" stroke-linecap="round" />
    <path d="M118 92 l22 28 l4 18" stroke="#e59ac0" stroke-width="13" fill="none" stroke-linecap="round" />
    <g stroke="#8c2a55" stroke-width="3" stroke-linecap="round">
      <path d="M54 136 l-5 9 M51 132 l-9 4 M52 126 l-10 -1" />
      <path d="M146 136 l5 9 M149 132 l9 4 M148 126 l10 -1" />
    </g>

    <!-- head -->
    <ellipse cx="100" cy="56" rx="28" ry="31" fill="#f7d7e6" />
    <path
      d="M100 22 q32 0 34 36 q2 30 -8 52 q-8 -26 -6 -50 q-20 10 -40 0 q2 24 -6 50 q-10 -22 -8 -52 q2 -36 34 -36z"
      fill="#2a0f28"
    />
    <ellipse cx="90" cy="56" rx="7" ry="8" fill="#fff" />
    <ellipse cx="110" cy="56" rx="7" ry="8" fill="#fff" />
    <circle cx="90" cy="57" r="4" fill="#d8325a" />
    <circle cx="110" cy="57" r="4" fill="#d8325a" />
    <circle cx="91.4" cy="55" r="1.4" fill="#fff" />
    <circle cx="111.4" cy="55" r="1.4" fill="#fff" />
    <path d="M80 44 q10 -6 18 -1 M120 44 q-10 -6 -18 -1" stroke="#2a0f28" stroke-width="3" fill="none" stroke-linecap="round" />
    <path d="M90 72 q10 10 20 0 q-10 5 -20 0z" fill="#8c2039" />
    <path d="M93 74 l3 7 l3 -6z" fill="#fff" />
    <path d="M107 74 l-3 7 l-3 -6z" fill="#fff" />
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>

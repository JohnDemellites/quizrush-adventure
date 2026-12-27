<template>
  <svg class="art" viewBox="0 0 200 220" role="img" aria-label="Aswang, a hunched shape-shifting creature">
    <defs>
      <linearGradient id="aswang-fur" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7a4fb0" />
        <stop offset="1" stop-color="#3a2060" />
      </linearGradient>
    </defs>

    <ellipse cx="100" cy="206" rx="52" ry="9" fill="rgba(0,0,0,0.3)" />

    <!-- wings -->
    <path d="M70 104 q-44 -14 -58 16 q16 -2 24 6 q-10 10 -8 24 q16 -16 38 -16z" fill="#2a1446" stroke="#5e35a0" stroke-width="2" />
    <path d="M130 104 q44 -14 58 16 q-16 -2 -24 6 q10 10 8 24 q-16 -16 -38 -16z" fill="#2a1446" stroke="#5e35a0" stroke-width="2" />

    <!-- haunches -->
    <ellipse cx="78" cy="176" rx="22" ry="20" fill="url(#aswang-fur)" />
    <ellipse cx="122" cy="176" rx="22" ry="20" fill="url(#aswang-fur)" />
    <g stroke="#1e1038" stroke-width="3" stroke-linecap="round">
      <path d="M66 192 l-4 8 M74 194 l0 8 M82 192 l4 8" />
      <path d="M118 192 l-4 8 M126 194 l0 8 M134 192 l4 8" />
    </g>

    <!-- hunched back -->
    <path d="M62 150 q-6 -48 38 -54 q44 6 38 54 q-38 18 -76 0z" fill="url(#aswang-fur)" />
    <path d="M100 100 q18 4 24 30 q-24 10 -48 0 q6 -26 24 -30z" fill="#9a6fd0" opacity="0.4" />

    <!-- arms -->
    <path d="M70 120 l-20 34 l-2 20" stroke="#5a36a0" stroke-width="13" fill="none" stroke-linecap="round" />
    <path d="M130 120 l20 34 l2 20" stroke="#5a36a0" stroke-width="13" fill="none" stroke-linecap="round" />
    <g stroke="#1e1038" stroke-width="3" stroke-linecap="round">
      <path d="M44 170 l-6 8 M46 176 l-9 4 M50 180 l-6 8" />
      <path d="M156 170 l6 8 M154 176 l9 4 M150 180 l6 8" />
    </g>

    <!-- head with snout -->
    <ellipse cx="100" cy="74" rx="32" ry="28" fill="url(#aswang-fur)" />
    <path d="M70 56 l-10 -28 l26 14z" fill="#5a36a0" />
    <path d="M130 56 l10 -28 l-26 14z" fill="#5a36a0" />
    <path d="M74 34 l-4 -12 l12 7z" fill="#ff9aa8" opacity="0.6" />
    <path d="M126 34 l4 -12 l-12 7z" fill="#ff9aa8" opacity="0.6" />

    <ellipse cx="100" cy="92" rx="20" ry="15" fill="#6b43a8" />
    <ellipse cx="100" cy="88" rx="7" ry="5" fill="#1e1038" />
    <path d="M86 98 q14 12 28 0 q-14 6 -28 0z" fill="#2a1046" />
    <path d="M89 99 l3 9 l4 -8z" fill="#fff" />
    <path d="M111 99 l-3 9 l-4 -8z" fill="#fff" />

    <ellipse cx="86" cy="68" rx="10" ry="11" fill="#ffe9a8" />
    <ellipse cx="114" cy="68" rx="10" ry="11" fill="#ffe9a8" />
    <ellipse cx="87" cy="69" rx="3.4" ry="7" fill="#241240" />
    <ellipse cx="115" cy="69" rx="3.4" ry="7" fill="#241240" />
    <circle cx="89" cy="65" r="1.8" fill="#fff" />
    <circle cx="117" cy="65" r="1.8" fill="#fff" />
    <path d="M72 54 q14 -6 24 0 M128 54 q-14 -6 -24 0" stroke="#1e1038" stroke-width="3.5" fill="none" stroke-linecap="round" />
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>

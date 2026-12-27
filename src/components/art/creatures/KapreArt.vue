<template>
  <svg class="art" viewBox="0 0 200 220" role="img" aria-label="Kapre, a friendly tree giant smoking a pipe">
    <defs>
      <linearGradient id="kapre-skin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5a7a46" />
        <stop offset="1" stop-color="#31472a" />
      </linearGradient>
    </defs>

    <ellipse cx="100" cy="208" rx="58" ry="10" fill="rgba(0,0,0,0.34)" />

    <!-- legs -->
    <rect x="72" y="156" width="22" height="42" rx="11" fill="url(#kapre-skin)" />
    <rect x="106" y="156" width="22" height="42" rx="11" fill="url(#kapre-skin)" />
    <ellipse cx="80" cy="198" rx="19" ry="9" fill="#22331d" />
    <ellipse cx="120" cy="198" rx="19" ry="9" fill="#22331d" />

    <!-- torso -->
    <path d="M62 92 q38 -16 76 0 q14 40 6 74 q-44 14 -88 0 q-8 -34 6 -74z" fill="url(#kapre-skin)" />
    <path d="M78 110 q22 10 44 0 q2 16 -22 22 q-24 -6 -22 -22z" fill="#6b8f52" opacity="0.55" />
    <path d="M64 158 q36 14 72 0 l0 10 q-36 14 -72 0z" fill="#6b4a2a" />
    <rect x="92" y="156" width="16" height="16" rx="4" fill="var(--gold)" />

    <!-- arms -->
    <rect x="34" y="96" width="22" height="56" rx="11" fill="url(#kapre-skin)" transform="rotate(10 45 124)" />
    <rect x="144" y="96" width="22" height="56" rx="11" fill="url(#kapre-skin)" transform="rotate(-24 155 124)" />
    <circle cx="50" cy="156" r="12" fill="#5a7a46" />
    <circle cx="164" cy="104" r="12" fill="#5a7a46" />

    <!-- pipe -->
    <g>
      <rect x="128" y="86" width="34" height="7" rx="3.5" fill="#6b4a2a" transform="rotate(-12 145 90)" />
      <path d="M124 76 q-12 2 -12 12 q0 10 12 10 q10 0 10 -10z" fill="#4a3220" />
      <circle cx="118" cy="78" r="5" fill="#ff8b3d" opacity="0.9" />
      <circle cx="106" cy="58" r="9" fill="#d6ffdd" opacity="0.3" />
      <circle cx="92" cy="38" r="12" fill="#d6ffdd" opacity="0.22" />
      <circle cx="78" cy="20" r="14" fill="#d6ffdd" opacity="0.15" />
    </g>

    <!-- head -->
    <circle cx="100" cy="62" r="36" fill="#5a7a46" />
    <path d="M64 56 q6 -36 36 -36 q30 0 36 36 q-12 -16 -36 -14 q-24 -2 -36 14z" fill="#2a1b12" />
    <!-- beard -->
    <path d="M70 72 q6 46 30 48 q24 -2 30 -48 q-12 22 -30 20 q-18 2 -30 -20z" fill="#2a1b12" />

    <ellipse cx="86" cy="62" rx="10" ry="11" fill="#ffe9a8" />
    <ellipse cx="114" cy="62" rx="10" ry="11" fill="#ffe9a8" />
    <circle cx="87" cy="63" r="5" fill="#241240" />
    <circle cx="115" cy="63" r="5" fill="#241240" />
    <circle cx="88.8" cy="61" r="1.8" fill="#fff" />
    <circle cx="116.8" cy="61" r="1.8" fill="#fff" />
    <path d="M72 48 q14 -8 26 -2 M128 48 q-14 -8 -26 -2" stroke="#2a1b12" stroke-width="4" fill="none" stroke-linecap="round" />
    <path d="M90 84 q10 8 20 0" stroke="#1b1208" stroke-width="3.5" fill="none" stroke-linecap="round" />

    <!-- leaves on shoulders -->
    <path d="M58 92 q-14 -8 -20 2 q12 8 20 -2z" fill="#4ad07c" />
    <path d="M142 92 q14 -8 20 2 q-12 8 -20 -2z" fill="#4ad07c" />
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>

<template>
  <svg class="art" viewBox="0 0 200 220" role="img" aria-label="Young Filipino hero holding a glowing bolo">
    <defs>
      <linearGradient id="hero-tunic" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7ddbff" />
        <stop offset="1" stop-color="#2d8fd6" />
      </linearGradient>
      <linearGradient id="hero-blade" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="0.55" stop-color="#d9f1ff" />
        <stop offset="1" stop-color="#7cc8ff" />
      </linearGradient>
      <radialGradient id="hero-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#bff0ff" stop-opacity="0.85" />
        <stop offset="1" stop-color="#bff0ff" stop-opacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="100" cy="207" rx="54" ry="10" fill="rgba(0,0,0,0.3)" />

    <!-- cape -->
    <path d="M74 92 q-30 46 -14 94 q28 10 58 0 q-18 -48 -8 -94 z" fill="#c92f55" />
    <path d="M74 92 q-18 44 -8 84 q12 4 22 2 q-10 -44 -2 -86 z" fill="#e8537a" />

    <!-- legs + boots -->
    <rect x="82" y="148" width="16" height="44" rx="8" fill="#43305f" />
    <rect x="104" y="148" width="16" height="44" rx="8" fill="#43305f" />
    <ellipse cx="88" cy="194" rx="15" ry="9" fill="#2a1b45" />
    <ellipse cx="114" cy="194" rx="15" ry="9" fill="#2a1b45" />

    <!-- body -->
    <rect x="70" y="92" width="60" height="66" rx="26" fill="url(#hero-tunic)" />
    <path d="M86 94 q14 16 28 0 q-4 20 -14 22 q-10 -2 -14 -22z" fill="#fff7e6" opacity="0.7" />
    <rect x="68" y="138" width="64" height="14" rx="7" fill="var(--gold)" />
    <circle cx="100" cy="145" r="7" fill="#ffe9a8" stroke="#e39b1b" stroke-width="3" />

    <!-- back arm -->
    <rect x="58" y="100" width="15" height="42" rx="7.5" fill="#2d8fd6" transform="rotate(12 65 120)" />
    <circle cx="60" cy="144" r="9" fill="#f6c89f" />

    <!-- sword arm -->
    <rect x="128" y="86" width="15" height="46" rx="7.5" fill="#56b7ef" transform="rotate(-24 135 110)" />
    <circle cx="149" cy="90" r="10" fill="#f6c89f" />

    <!-- bolo -->
    <g class="hero-weapon">
      <circle cx="160" cy="54" r="40" fill="url(#hero-glow)" />
      <rect x="145" y="78" width="10" height="22" rx="5" fill="#8a5a2b" transform="rotate(-20 150 89)" />
      <rect x="138" y="76" width="26" height="7" rx="3.5" fill="var(--gold-deep)" transform="rotate(-20 151 79)" />
      <path d="M156 74 l12 -44 q8 -18 14 -2 l-10 48 z" fill="url(#hero-blade)" stroke="#9fd8ff" stroke-width="2" stroke-linejoin="round" />
    </g>

    <!-- head -->
    <circle cx="100" cy="64" r="33" fill="#f6c89f" />
    <path d="M67 58 q4 -34 33 -34 q29 0 33 34 q-10 -14 -33 -12 q-23 -2 -33 12z" fill="#2c1b3f" />
    <path d="M64 56 q36 -14 72 0 l0 11 q-36 -12 -72 0z" fill="#c92f55" />
    <path d="M64 58 q-14 2 -18 16 q10 2 18 -5z" fill="#c92f55" />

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
.hero-weapon {
  transform-origin: 150px 90px;
}
</style>

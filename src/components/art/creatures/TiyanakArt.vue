<template>
  <svg class="art" viewBox="0 0 200 220" role="img" aria-label="Tiyanak, a mischievous baby-like creature">
    <defs>
      <radialGradient id="tiyanak-skin" cx="0.4" cy="0.3" r="0.8">
        <stop offset="0" stop-color="#ffcf9f" />
        <stop offset="1" stop-color="#e08a52" />
      </radialGradient>
    </defs>

    <ellipse cx="100" cy="206" rx="46" ry="9" fill="rgba(0,0,0,0.3)" />

    <!-- legs -->
    <ellipse cx="84" cy="188" rx="15" ry="12" fill="url(#tiyanak-skin)" />
    <ellipse cx="116" cy="188" rx="15" ry="12" fill="url(#tiyanak-skin)" />
    <path d="M78 190 l-5 7 M84 193 l0 8 M90 190 l5 7" stroke="#b36a3a" stroke-width="2.5" stroke-linecap="round" />

    <!-- body + nappy -->
    <ellipse cx="100" cy="162" rx="36" ry="30" fill="url(#tiyanak-skin)" />
    <path d="M66 158 q34 20 68 0 q4 26 -34 30 q-38 -4 -34 -30z" fill="#fff7e6" />
    <circle cx="74" cy="162" r="4" fill="#ffc94d" />

    <!-- arms -->
    <ellipse cx="60" cy="150" rx="15" ry="11" fill="url(#tiyanak-skin)" transform="rotate(-25 60 150)" />
    <ellipse cx="140" cy="150" rx="15" ry="11" fill="url(#tiyanak-skin)" transform="rotate(25 140 150)" />
    <path d="M48 142 l-6 -5 M46 148 l-8 -1 M48 154 l-6 4" stroke="#b36a3a" stroke-width="2.5" stroke-linecap="round" />
    <path d="M152 142 l6 -5 M154 148 l8 -1 M152 154 l6 4" stroke="#b36a3a" stroke-width="2.5" stroke-linecap="round" />

    <!-- head -->
    <path d="M58 76 q-14 -22 6 -26 q6 10 14 14z" fill="#e08a52" />
    <path d="M142 76 q14 -22 -6 -26 q-6 10 -14 14z" fill="#e08a52" />
    <circle cx="100" cy="92" r="48" fill="url(#tiyanak-skin)" />
    <path d="M96 44 q-6 -16 8 -20 q-4 10 4 18z" fill="#4a2c16" />

    <!-- face -->
    <ellipse cx="82" cy="86" rx="12" ry="13" fill="#fff4e8" />
    <ellipse cx="118" cy="86" rx="12" ry="13" fill="#fff4e8" />
    <circle cx="83" cy="88" r="7" fill="#d8325a" />
    <circle cx="117" cy="88" r="7" fill="#d8325a" />
    <circle cx="85" cy="85.5" r="2.4" fill="#fff" />
    <circle cx="119" cy="85.5" r="2.4" fill="#fff" />
    <path d="M70 70 q12 -7 22 -1 M130 70 q-12 -7 -22 -1" stroke="#7a4421" stroke-width="3.5" fill="none" stroke-linecap="round" />

    <path d="M82 112 q18 20 36 0 q-18 8 -36 0z" fill="#8c2039" />
    <path d="M86 113 l5 9 l5 -8z" fill="#fff" />
    <path d="M114 113 l-5 9 l-5 -8z" fill="#fff" />
    <ellipse cx="66" cy="106" rx="8" ry="6" fill="#ff9aa8" opacity="0.65" />
    <ellipse cx="134" cy="106" rx="8" ry="6" fill="#ff9aa8" opacity="0.65" />

    <!-- crocodile tear -->
    <path d="M78 104 q-4 12 2 14 q6 -2 2 -14z" fill="#9ad7ff" opacity="0.85" />
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>

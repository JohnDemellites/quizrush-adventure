<template>
  <svg class="art" viewBox="0 0 200 220" role="img" aria-label="White Lady, a floating ghost in a long white gown">
    <defs>
      <linearGradient id="wl-gown" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.95" />
        <stop offset="0.6" stop-color="#dff0ff" stop-opacity="0.8" />
        <stop offset="1" stop-color="#9ad7ff" stop-opacity="0.12" />
      </linearGradient>
      <radialGradient id="wl-aura" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#cfeaff" stop-opacity="0.5" />
        <stop offset="1" stop-color="#cfeaff" stop-opacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="100" cy="204" rx="40" ry="8" fill="rgba(120,180,255,0.18)" />
    <circle cx="100" cy="104" r="86" fill="url(#wl-aura)" />

    <!-- gown -->
    <path
      d="M100 56 q30 6 36 58 q6 52 -6 84 q-30 10 -60 0 q-12 -32 -6 -84 q6 -52 36 -58z"
      fill="url(#wl-gown)"
    />
    <path d="M100 120 q-10 42 -6 74 q6 4 12 0 q4 -32 -6 -74z" fill="#ffffff" opacity="0.5" />

    <!-- sleeves / hands -->
    <path d="M66 92 q-24 24 -18 52 q10 4 16 -6 q-4 -24 10 -36z" fill="url(#wl-gown)" />
    <path d="M134 92 q24 24 18 52 q-10 4 -16 -6 q4 -24 -10 -36z" fill="url(#wl-gown)" />
    <circle cx="52" cy="142" r="8" fill="#eef7ff" />
    <circle cx="148" cy="142" r="8" fill="#eef7ff" />

    <!-- head -->
    <ellipse cx="100" cy="62" rx="29" ry="33" fill="#f4fbff" />

    <!-- hair -->
    <path
      d="M100 26 q34 0 36 40 q2 42 -10 70 q-8 -34 -6 -62 q-20 10 -40 0 q2 28 -6 62 q-12 -28 -10 -70 q2 -40 36 -40z"
      fill="#1b1430"
    />
    <path d="M78 36 q22 -10 44 0 q-22 -4 -44 0z" fill="#3a2d57" />

    <!-- face -->
    <ellipse cx="89" cy="62" rx="6" ry="8" fill="#2a3a5c" />
    <ellipse cx="111" cy="62" rx="6" ry="8" fill="#2a3a5c" />
    <circle cx="89" cy="62" r="2.6" fill="#bfe6ff" />
    <circle cx="111" cy="62" r="2.6" fill="#bfe6ff" />
    <path d="M94 80 q6 5 12 0" stroke="#8aa6c4" stroke-width="3" fill="none" stroke-linecap="round" />
    <path d="M86 74 q-4 12 1 14 q5 -2 1 -14z" fill="#9ad7ff" opacity="0.8" />

    <!-- wisps -->
    <circle cx="44" cy="80" r="4" fill="#cfeaff" opacity="0.7" />
    <circle cx="158" cy="98" r="5" fill="#cfeaff" opacity="0.6" />
    <circle cx="150" cy="56" r="3" fill="#cfeaff" opacity="0.8" />
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>

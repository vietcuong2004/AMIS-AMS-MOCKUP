<template>
  <svg class="thumb-svg" viewBox="0 0 240 135" aria-hidden="true">
    <defs>
      <linearGradient :id="`tg-${variant}`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" :stop-color="colors[0]" />
        <stop offset="100%" :stop-color="colors[1]" />
      </linearGradient>
      <radialGradient :id="`tgg-${variant}`" cx="20%" cy="20%" r="80%">
        <stop offset="0%" :stop-color="colors[2]" stop-opacity="0.45" />
        <stop offset="100%" :stop-color="colors[1]" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="240" height="135" :fill="`url(#tg-${variant})`" />
    <rect width="240" height="135" :fill="`url(#tgg-${variant})`" />
    <rect x="20" y="18" width="200" height="117" rx="6" fill="#f3f5f7" />
    <rect x="20" y="18" width="200" height="16" rx="6" fill="#ffffff" />
    <rect x="20" y="28" width="200" height="6" fill="#ffffff" />
    <circle cx="30" cy="26" r="2.2" fill="#0e9a62" />
    <rect x="37" y="24" width="44" height="4" rx="2" fill="#d0d5dd" />
    <rect x="184" y="23" width="26" height="6" rx="3" fill="#0e9a62" fill-opacity="0.85" />
    <template v-if="variant === 'setup'">
      <rect x="92" y="42" width="56" height="16" rx="4" fill="#ffffff" stroke="#0e9a62" stroke-opacity="0.5" stroke-width="1.2" />
      <rect x="102" y="48" width="36" height="4" rx="2" fill="#0e9a62" />
      <line x1="120" y1="58" x2="120" y2="70" stroke="#98a2b3" stroke-width="1.4" />
      <line x1="60" y1="70" x2="180" y2="70" stroke="#98a2b3" stroke-width="1.4" />
      <line x1="60" y1="70" x2="60" y2="78" stroke="#98a2b3" stroke-width="1.4" />
      <line x1="120" y1="70" x2="120" y2="78" stroke="#98a2b3" stroke-width="1.4" />
      <line x1="180" y1="70" x2="180" y2="78" stroke="#98a2b3" stroke-width="1.4" />
      <rect x="34" y="78" width="52" height="22" rx="4" fill="#ffffff" />
      <rect x="42" y="86" width="36" height="4" rx="2" fill="#0e9a62" fill-opacity="0.7" />
      <rect x="94" y="78" width="52" height="22" rx="4" fill="#e6f5ef" />
      <rect x="102" y="86" width="36" height="4" rx="2" fill="#0e9a62" />
      <rect x="154" y="78" width="52" height="22" rx="4" fill="#ffffff" />
      <rect x="162" y="86" width="36" height="4" rx="2" fill="#98a2b3" fill-opacity="0.6" />
    </template>
    <template v-else-if="variant === 'users'">
      <rect x="30" y="42" width="180" height="22" rx="4" fill="#ffffff" />
      <circle cx="44" cy="53" r="6" fill="#d1fae5" />
      <rect x="56" y="49" width="64" height="4" rx="2" fill="#101828" fill-opacity="0.65" />
      <rect x="164" y="48" width="36" height="9" rx="4.5" fill="#0e9a62" />
      <rect x="30" y="70" width="180" height="22" rx="4" fill="#ffffff" />
      <circle cx="44" cy="81" r="6" fill="#d1fae5" />
      <rect x="56" y="77" width="72" height="4" rx="2" fill="#101828" fill-opacity="0.65" />
      <rect x="164" y="76" width="36" height="9" rx="4.5" fill="#0e9a62" fill-opacity="0.75" />
      <rect x="30" y="98" width="180" height="22" rx="4" fill="#ffffff" />
      <circle cx="44" cy="109" r="6" fill="#e6f5ef" />
      <rect x="56" y="105" width="54" height="4" rx="2" fill="#98a2b3" />
      <rect x="164" y="104" width="36" height="9" rx="4.5" fill="#d1fae5" />
    </template>
    <template v-else-if="variant === 'batch'">
      <rect x="30" y="42" width="180" height="14" rx="3" fill="#e6f5ef" />
      <rect x="38" y="46" width="54" height="6" rx="2" fill="#0e9a62" fill-opacity="0.7" />
      <rect x="156" y="46" width="44" height="6" rx="3" fill="#0e9a62" />
      <rect x="30" y="62" width="180" height="14" rx="3" fill="#ffffff" />
      <rect x="38" y="66" width="34" height="6" rx="2" fill="#0e9a62" fill-opacity="0.8" />
      <rect x="78" y="66" width="76" height="6" rx="2" fill="#d0d5dd" />
      <rect x="30" y="81" width="180" height="14" rx="3" fill="#ffffff" />
      <rect x="38" y="85" width="34" height="6" rx="2" fill="#0e9a62" fill-opacity="0.8" />
      <rect x="78" y="85" width="76" height="6" rx="2" fill="#d0d5dd" />
      <rect x="30" y="100" width="180" height="14" rx="3" fill="#ffffff" />
      <rect x="38" y="104" width="34" height="6" rx="2" fill="#0e9a62" fill-opacity="0.8" />
      <rect x="78" y="104" width="76" height="6" rx="2" fill="#d0d5dd" />
    </template>
    <template v-else-if="variant === 'ai'">
      <rect x="30" y="42" width="180" height="24" rx="5" fill="#e6f7f1" stroke="#0e9a62" stroke-opacity="0.35" stroke-width="1" />
      <path d="M44 48 L46 52 L50 54 L46 56 L44 60 L42 56 L38 54 L42 52 Z" fill="#0e9a62" />
      <rect x="56" y="50" width="92" height="5" rx="2.5" fill="#0e9a62" fill-opacity="0.65" />
      <rect x="56" y="58" width="60" height="4" rx="2" fill="#98a2b3" fill-opacity="0.6" />
      <rect x="30" y="74" width="86" height="46" rx="4" fill="#ffffff" />
      <rect x="38" y="83" width="54" height="5" rx="2" fill="#0e9a62" fill-opacity="0.7" />
      <rect x="38" y="93" width="68" height="4" rx="2" fill="#d0d5dd" />
      <rect x="38" y="102" width="46" height="4" rx="2" fill="#d0d5dd" />
      <rect x="124" y="74" width="86" height="46" rx="4" fill="#ffffff" />
      <rect x="132" y="83" width="62" height="5" rx="2" fill="#0e9a62" fill-opacity="0.7" />
      <rect x="132" y="93" width="50" height="4" rx="2" fill="#d0d5dd" />
      <rect x="132" y="103" width="40" height="9" rx="4" fill="#0e9a62" />
    </template>
    <template v-else>
      <rect x="30" y="42" width="44" height="82" rx="4" fill="#ffffff" />
      <rect x="36" y="50" width="32" height="5" rx="2" fill="#0e9a62" fill-opacity="0.75" />
      <rect x="36" y="61" width="26" height="4" rx="2" fill="#d0d5dd" />
      <rect x="36" y="71" width="30" height="4" rx="2" fill="#d0d5dd" />
      <rect x="36" y="81" width="24" height="4" rx="2" fill="#d0d5dd" />
      <rect x="82" y="42" width="128" height="82" rx="4" fill="#ffffff" />
      <rect x="92" y="52" width="76" height="6" rx="2" fill="#98a2b3" fill-opacity="0.5" />
      <rect x="92" y="66" width="108" height="10" rx="3" fill="#eef9f4" />
      <rect x="92" y="82" width="108" height="10" rx="3" fill="#f3f5f7" />
      <rect x="92" y="98" width="84" height="10" rx="3" fill="#eef9f4" />
    </template>
  </svg>
</template>

<script>
const PALETTE = {
  setup: ['#0b8c5c', '#06573b', '#2dd4bf'],
  users: ['#0e9a62', '#076143', '#34d399'],
  group: ['#0c8f5b', '#075e3c', '#10b981'],
  type: ['#0e9a62', '#086742', '#22c55e'],
  location: ['#0d8d59', '#065736', '#34d399'],
  asset: ['#0e9a62', '#065f3b', '#10b981'],
  batch: ['#0d8f5c', '#065538', '#34d399'],
  ai: ['#0b8f6a', '#064e54', '#2dd4bf'],
  excel: ['#0b8454', '#064e32', '#2dd4bf'],
  overview: ['#0e9a62', '#07613e', '#34d399'],
  mobile: ['#0c8e6b', '#065743', '#2dd4bf'],
  ecosystem: ['#0e9a62', '#08603f', '#10b981'],
}

export default {
  name: 'GreenThumbnail',
  props: {
    variant: { type: String, required: true },
  },
  computed: {
    colors() {
      return PALETTE[this.variant] || PALETTE.setup
    },
  },
}
</script>

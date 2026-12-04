<script setup lang="ts">
import { useId } from 'vue'

withDefaults(
  defineProps<{
    withTile?: boolean
    label?: string
  }>(),
  { withTile: true, label: 'FlowCore' },
)

const uid = useId()
const tileId = `${uid}-tile`
const coreId = `${uid}-core`
const glossId = `${uid}-gloss`
</script>

<template>
  <svg viewBox="0 0 48 48" role="img" :aria-label="label" class="shrink-0">
    <defs>
      <linearGradient :id="tileId" x1="8" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="hsl(var(--primary))" />
        <stop offset="1" stop-color="hsl(var(--accent))" />
      </linearGradient>
      <linearGradient :id="coreId" x1="25" y1="20" x2="33" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="hsl(var(--primary))" />
        <stop offset="1" stop-color="hsl(var(--accent))" />
      </linearGradient>
      <linearGradient :id="glossId" x1="8" y1="5" x2="30" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="hsl(var(--primary-foreground))" stop-opacity="0.28" />
        <stop offset="1" stop-color="hsl(var(--primary-foreground))" stop-opacity="0" />
      </linearGradient>
    </defs>

    <template v-if="withTile">
      <rect x="2" y="2" width="44" height="44" rx="13" :fill="`url(#${tileId})`" />
      <rect x="2" y="2" width="44" height="44" rx="13" :fill="`url(#${glossId})`" />
    </template>

    <path
      d="M11.5 14 Q18 14 21.5 20"
      fill="none"
      stroke="hsl(var(--primary-foreground))"
      stroke-width="5"
      stroke-linecap="round"
    />
    <path
      d="M11.5 34 Q18 34 21.5 28"
      fill="none"
      stroke="hsl(var(--primary-foreground))"
      stroke-width="5"
      stroke-linecap="round"
    />
    <rect
      x="23.6"
      y="18.6"
      width="10.8"
      height="10.8"
      rx="3.1"
      transform="rotate(45 29 24)"
      fill="hsl(var(--primary-foreground))"
    />
    <rect
      x="26.5"
      y="21.5"
      width="5"
      height="5"
      rx="1.6"
      transform="rotate(45 29 24)"
      :fill="`url(#${coreId})`"
    />
  </svg>
</template>

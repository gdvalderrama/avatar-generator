<template>
  <header class="relative-position">
    <h1 class="text-center text-h5 q-py-md q-px-xl">Design your alpaca!</h1>
    <q-btn
      class="theme-toggle"
      flat
      round
      :icon="isDark ? matLightMode : matDarkMode"
      :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
      @click="toggle"
    />
  </header>
</template>

<script setup>
import { matDarkMode, matLightMode } from "@quasar/extras/material-icons";
import { useThemePreference } from "../composables/useThemePreference.js";

const { isDark, toggle } = useThemePreference();
</script>

<style scoped>
.theme-toggle {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
}
</style>

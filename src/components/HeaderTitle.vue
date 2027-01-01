<template>
  <header class="relative-position">
    <h1 class="text-center text-h5 q-py-md q-px-xl">Design your alpaca!</h1>
    <q-btn
      class="theme-toggle"
      flat
      round
      :icon="current.icon"
      :aria-label="`Theme: ${current.label}. Change theme`"
    >
      <q-menu auto-close anchor="bottom right" self="top right">
        <q-list aria-label="Theme" class="theme-list">
          <q-item
            v-for="option in OPTIONS"
            :key="option.value"
            clickable
            :active="theme === option.value"
            active-class="theme-active"
            :aria-pressed="theme === option.value"
            @click="setTheme(option.value)"
          >
            <q-item-section avatar>
              <q-icon :name="option.icon" />
            </q-item-section>
            <q-item-section>{{ option.label }}</q-item-section>
          </q-item>
        </q-list>
      </q-menu>
    </q-btn>
  </header>
</template>

<script setup>
import { computed } from "vue";
import { matBrightnessAuto, matDarkMode, matLightMode } from "@quasar/extras/material-icons";
import { useThemePreference } from "../composables/useThemePreference.js";

const OPTIONS = [
  { value: "system", label: "Match system", icon: matBrightnessAuto },
  { value: "light", label: "Light", icon: matLightMode },
  { value: "dark", label: "Dark", icon: matDarkMode },
];

const { theme, setTheme } = useThemePreference();
const current = computed(() => OPTIONS.find((option) => option.value === theme.value));
</script>

<style scoped>
.theme-toggle {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
}

.theme-list {
  min-width: 180px;
}

.theme-active {
  color: var(--active-text);
}
</style>

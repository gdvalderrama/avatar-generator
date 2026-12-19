import { computed } from "vue";
import { useQuasar } from "quasar";

const STORAGE_KEY = "avatar-generator-theme";

function readSaved() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

function save(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage can be blocked (private mode); the toggle still works for this visit.
  }
}

// Follows the system setting until the user picks a theme, then keeps it.
export function useThemePreference() {
  const $q = useQuasar();
  const saved = readSaved();
  if (saved) $q.dark.set(saved === "dark");

  const isDark = computed(() => $q.dark.isActive);

  function toggle() {
    const next = !$q.dark.isActive;
    $q.dark.set(next);
    save(next ? "dark" : "light");
  }

  return { isDark, toggle };
}

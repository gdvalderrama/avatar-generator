import { ref } from "vue";
import { useQuasar } from "quasar";

// index.html reads the same key before the app loads; keep them the same.
export const STORAGE_KEY = "avatar-generator-theme";

// "light", "dark", or "system" (follow the device setting; not stored).
export function readSavedTheme() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "dark" || value === "light" ? value : "system";
  } catch {
    return "system";
  }
}

function save(theme) {
  try {
    if (theme === "system") window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked (private mode); the choice still works for this visit.
  }
}

// The value for Quasar's Dark plugin: true, false or "auto".
export function darkSetting(theme) {
  return theme === "system" ? "auto" : theme === "dark";
}

export function useThemePreference() {
  const $q = useQuasar();
  const theme = ref(readSavedTheme());
  $q.dark.set(darkSetting(theme.value));

  function setTheme(value) {
    theme.value = value;
    $q.dark.set(darkSetting(value));
    save(value);
  }

  return { theme, setTheme };
}

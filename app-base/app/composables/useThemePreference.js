import { useTheme } from "vuetify";

export const THEME_PREFERENCES = [
  { value: "system", label: "System", icon: "mdi-laptop" },
  { value: "light", label: "Light", icon: "mdi-white-balance-sunny" },
  { value: "dark", label: "Dark", icon: "mdi-moon-waning-crescent" },
];

/**
 * The user's theme preference: "system" (default, follows the OS live — see the
 * vuetify plugin's media-query listener), "light" or "dark". Stored in
 * localStorage as `userTheme`, which the plugin reads on startup.
 */
export function useThemePreference() {
  const theme = useTheme();
  const preference = useState("themePreference", () => "system");

  onMounted(() => {
    preference.value = localStorage.getItem("userTheme") || "system";
  });

  function resolve(value) {
    if (value !== "system") return value;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function set(value) {
    preference.value = value;
    localStorage.setItem("userTheme", value);
    theme.change(resolve(value));
  }

  const isDark = computed(() => theme.global.current.value.dark);

  return { preference, set, isDark, options: THEME_PREFERENCES };
}

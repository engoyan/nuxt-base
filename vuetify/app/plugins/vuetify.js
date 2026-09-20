import { watch, nextTick } from "vue";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import { VPie } from "vuetify/labs/VPie";
import { VCommandPalette } from "vuetify/labs/VCommandPalette";
import { VHighlight } from "vuetify/labs/VHighlight";

function getTheme(resolvedCookie) {
  // SSR must render the same theme the client will resolve, otherwise Vue's
  // hydration leaves the server's `v-theme--*` class in place (it only warns).
  // The client writes the resolved theme to a cookie; first visits fall back to dark.
  if (import.meta.server) {
    return resolvedCookie === "light" ? "light" : "dark";
  }

  // On client, check localStorage and system preferences
  // Use try-catch to handle cases where localStorage might not be available
  try {
    const userTheme = localStorage.getItem("userTheme") || "system";

    switch (userTheme) {
      case "dark":
      case "light":
        return userTheme;
      default:
      case "system":
        return window.matchMedia &&
          window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    }
  } catch (e) {
    // Fallback to light if localStorage access fails
    return "light";
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const config = useAppConfig();
  const { themes, variables } = config.vuetify || {};

  const resolvedThemeCookie = useCookie("theme-resolved", { maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  const initialTheme = getTheme(resolvedThemeCookie.value) || "dark";

  const vuetify = createVuetify({
    defaults: {
      global: {
        ripple: false, // Disable ripple to reduce non-passive touch event listeners
      },
      VBtn: {
        // elevation: 4,
        // prependIcon: "$vuetify",
      },
      VTooltip: {
        location: "top",
      },
    },
    ssr: true,
    components: {
      ...components,
      VPie,
      VCommandPalette,
      VHighlight,
    },
    directives,
    theme: {
      defaultTheme: initialTheme,
      themes: {
        dark: {
          // variables,
          // colors,
          // {
          // primary: colors.lime.accent4,
          // background: "#FFFFFF",
          // surface: "#FFFFFF",
          // "surface-bright": "#FFFFFF",
          // "surface-light": "#EEEEEE",
          // "surface-variant": "#424242",
          // "on-surface-variant": "#EEEEEE",
          // "primary-darken-1": "#1F5592",
          // secondary: "#48A9A6",
          // "secondary-darken-1": "#018786",
          // error: "#B00020",
          // info: "#2196F3",
          // success: "#4CAF50",
          // warning: "#FB8C00",
          // },
        },
        ...(themes || {}),
      },
    },
    // theme: {
    //   dark: true,
    //   themes: {
    //     dark: {
    //       primary: "#ff595e",
    //       secondary: "#ffca3a",
    //       accent: "#8ac926",
    //       error: "#B00020",
    //       info: "#2196F3",
    //       success: "#4CAF50",
    //       warning: "#FB8C00",
    //     },
    //   },
    // },
  });

  nuxtApp.vueApp.use(vuetify);

  if (import.meta.client) {
    // Keep the SSR cookie in step with whatever theme is active.
    const syncCookie = () => { resolvedThemeCookie.value = vuetify.theme.global.name.value; };
    syncCookie();
    watch(vuetify.theme.global.name, syncCookie);

    // Follow the OS theme live while the user's choice is "system" (useThemePreference stores
    // "light" / "dark" / "system" in localStorage). getTheme() only reads it once at start.
    if (window.matchMedia) {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      media.addEventListener("change", () => {
        const choice = localStorage.getItem("userTheme") || "system";
        if (choice === "system") vuetify.theme.change(media.matches ? "dark" : "light");
      });
    }

    // First visit (no cookie yet): the server guessed wrong and hydration kept its class.
    // Flip the theme away and back so Vuetify re-applies the right one — but only once
    // .v-application has hydrated (async layouts hydrate after app:mounted), otherwise
    // the flip renders into nothing and hydration adopts the stale class anyway.
    const resyncThemeClass = () => {
      let tries = 0;
      const check = () => {
        const el = document.querySelector(".v-application");
        if (!el || !el.__vueParentComponent) { if (tries++ < 50) setTimeout(check, 100); return; }
        const want = vuetify.theme.global.name.value;
        if (el.classList.contains(`v-theme--${want}`)) return;
        vuetify.theme.change(want === "dark" ? "light" : "dark");
        nextTick(() => vuetify.theme.change(want));
      };
      check();
    };
    nuxtApp.hook("app:mounted", resyncThemeClass);
    nuxtApp.hook("page:finish", resyncThemeClass);
  }

  // Store vuetify instance for theme plugin
  nuxtApp.vueApp.config.globalProperties.$vuetify = vuetify;
});

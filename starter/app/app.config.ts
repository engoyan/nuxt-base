export default defineAppConfig({
  nuxtBase: {
    title: "NuxtBase App",
    menu: [
      { text: "Home", to: "/", icon: "mdi-home" },
      { text: "Admin", to: "/admin", icon: "mdi-shield-crown", admin: true },
    ],
    signup: false,
    afterLoginURL: "/",
    afterSignupURL: "/",
  },
  admin: {
    title: "Admin",
    layout: {
      title: "Admin",
      bottomNav: true,
      bottomNavMax: 4,
    },
    nav: [
      {
        section: "Overview",
        order: 0,
        placement: "sidebar",
        items: [
          { title: "Dashboard", to: "/admin", icon: "mdi-view-dashboard" },
          { title: "Users", to: "/admin/users", icon: "mdi-account-group" },
        ],
      },
    ],
  },
});

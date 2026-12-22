<template>
  <div class="fill-height d-flex flex-row justify-center align-center gradient">
    <v-card
      v-if="resolvedImage && imagePosition === 'left'"
      width="50%"
      height="100%"
      class="rounded-0 hidden-sm-and-down"
      flat
      color="transparent"
    >
      <v-img
        :src="resolvedImage"
        gradient="to bottom, rgba(0,0,0,.1), rgba(0,0,0,.5)"
        height="100vh"
        cover
      >
        <div v-if="imageOverlayItems" class="d-flex align-end justify-end fill-height pa-6">
          <v-breadcrumbs :items="imageOverlayItems" class="image-overlay-breadcrumbs" />
        </div>
        <div class="image-inner-shadow image-inner-shadow--right" />
      </v-img>
    </v-card>

    <v-card
      max-width="420px"
      min-width="360px"
      class="mx-auto"
      flat
      color="transparent"
    >
      <v-card-text>
        <div class="mb-6">
          <div class="text-h5 font-weight-bold">
            {{ isAdminCollection ? "Admin Sign In" : isSignUp ? "Create Account" : "Sign In" }}
          </div>
          <div class="text-body-2 text-medium-emphasis mt-1">
            {{ config?.nuxtBase?.title || "NuxtBase" }}
          </div>
        </div>

        <v-form
          ref="form"
          @submit.prevent="() => (isSignUp && allowSignup ? signup() : login())"
        >
          <v-text-field
            v-if="config.nuxtBase?.required?.username && isSignUp && allowSignup"
            v-model="username"
            variant="solo-filled"
            label="Username"
            type="text"
            :rules="usernameRules"
            required
            class="my-4"
            @keyup.enter="signup()"
          />

          <v-text-field
            v-model="email"
            variant="solo-filled"
            type="email"
            label="Email"
            :rules="emailRules"
            required
            autocomplete="email"
            class="my-4"
            @keyup.enter="if (email) passwordField?.focus();"
          />

          <v-password-input
            ref="passwordField"
            v-model="password"
            variant="solo-filled"
            label="Password"
            :rules="passwordRules"
            required
            :autocomplete="isSignUp ? 'new-password' : 'current-password'"
            class="my-4"
            @keyup.enter="isSignUp && allowSignup ? signup() : login()"
          />

          <v-password-input
            v-if="isSignUp && allowSignup && config.nuxtBase?.required?.passwordConfirm"
            v-model="passwordConfirm"
            variant="solo-filled"
            label="Confirm Password"
            :rules="passwordConfirmRules"
            required
            autocomplete="new-password"
            class="my-4"
            @keyup.enter="signup()"
          />

          <div class="d-flex flex-row justify-center mt-2">
            <v-btn
              v-if="isSignUp && allowSignup"
              type="submit"
              size="x-large"
              rounded="xl"
              color="secondary"
              variant="flat"
              block
              :loading="loading"
              class="login-btn text-none font-weight-bold"
            >
              Sign Up
            </v-btn>
            <v-btn
              v-else
              type="submit"
              size="x-large"
              rounded="xl"
              color="primary"
              variant="flat"
              block
              :loading="loading"
              class="login-btn text-none font-weight-bold"
            >
              Login
            </v-btn>
          </div>

          <div
            v-if="allowSignup"
            class="pa-6 d-flex flex-column align-center justify-center"
          >
            <v-divider class="w-100 mb-3" />
            <span class="text-caption text-medium-emphasis pb-2">or</span>
            <v-btn
              v-if="isSignUp"
              size="large"
              variant="text"
              class="px-4 text-none"
              @click="isSignUp = false"
            >
              Back to Login
            </v-btn>
            <v-btn
              v-else
              size="large"
              variant="text"
              class="px-4 text-none"
              @click="isSignUp = true"
            >
              Sign Up
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>

    <v-card
      v-if="resolvedImage && imagePosition === 'right'"
      width="50%"
      height="100%"
      class="rounded-0 hidden-sm-and-down"
      flat
      color="transparent"
    >
      <v-img
        :src="resolvedImage"
        gradient="to bottom, rgba(0,0,0,.1), rgba(0,0,0,.5)"
        height="100vh"
        cover
      >
        <div v-if="imageOverlayItems" class="d-flex align-end justify-end fill-height pa-6">
          <v-breadcrumbs :items="imageOverlayItems" class="image-overlay-breadcrumbs" />
        </div>
        <div class="image-inner-shadow image-inner-shadow--left" />
      </v-img>
    </v-card>

    <v-snackbar
      v-model="snackbar"
      location="top end"
      color="error"
      timeout="5000"
    >
      {{ errorText }}
      <template #actions>
        <v-btn variant="text" @click="snackbar = false">Close</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script setup>
const props = defineProps({
  loginImage: {
    type: String,
    default: null,
  },
  loginImages: {
    type: Array,
    default: null,
  },
  imagePosition: {
    type: String,
    default: "left",
    validator: (value) => ["left", "right"].includes(value),
  },
  collection: {
    type: String,
    default: "users",
  },
  imageOverlayItems: {
    type: Array,
    default: null,
  },
});

const resolvedImage = props.loginImages?.length
  ? props.loginImages[Math.floor(Math.random() * props.loginImages.length)]
  : props.loginImage;

const pb = usePocketBase();
const config = useAppConfig();

const snackbar = ref(false);
const errorText = ref("");
const isSignUp = ref(false);
const loading = ref(false);
const passwordField = ref(null);

const username = ref("");
const email = ref("");
const password = ref("");
const passwordConfirm = ref("");
const form = ref(null);

const isAdminCollection = computed(
  () => props.collection === "admin" || props.collection === "_superusers",
);
// Never allow self-signup on admin login, and default signup to disabled (false)
const allowSignup = computed(
  () => !isAdminCollection.value && config?.nuxtBase?.signup === true,
);

const usernameRules = [(v) => !!v || "Username is required"];
const emailRules = [(v) => !!v || "Email is required"];
const passwordRules = [
  (v) => !!v || "Password is required",
  (v) => (v && v.length >= 8) || "Password must be at least 8 characters",
];
const passwordConfirmRules = [
  (v) => !!v || "Password confirmation is required",
  (v) => (v && v === password.value) || "Passwords must match",
];

const showError = (err) => {
  errorText.value =
    typeof err === "string"
      ? err
      : err?.response?.message || err?.data?.message || err?.message || "Authentication failed";
  snackbar.value = true;
};

async function login() {
  const { valid } = await form.value.validate();
  if (!valid) return false;

  try {
    loading.value = true;
    const collection = isAdminCollection.value ? "_superusers" : props.collection;
    await pb.collection(collection).authWithPassword(email.value.trim(), password.value);

    const authRedirect = localStorage.getItem("authRedirect");
    if (authRedirect) {
      localStorage.removeItem("authRedirect");
      navigateTo(authRedirect);
    } else if (isAdminCollection.value) {
      navigateTo("/admin");
    } else {
      navigateTo(config?.nuxtBase?.afterLoginURL || "/");
    }
  } catch (error) {
    showError(error);
  } finally {
    loading.value = false;
  }
}

async function signup() {
  if (!allowSignup.value) return false;
  if (!config.nuxtBase?.required?.passwordConfirm) {
    passwordConfirm.value = password.value;
  }
  const { valid } = await form.value.validate();
  if (!valid) return false;

  const data = {
    username: username.value,
    email: email.value.trim(),
    password: password.value,
    passwordConfirm: passwordConfirm.value,
    emailVisibility: false,
  };
  try {
    loading.value = true;
    await pb.collection(props.collection).create(data);
    await pb.collection(props.collection).authWithPassword(email.value.trim(), password.value);
    navigateTo(config?.nuxtBase?.afterSignupURL || "/");
  } catch (error) {
    showError(error);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (!pb.authStore.isValid) return;
  const record = pb.authStore.record;
  const isSuper = pb.authStore.isSuperuser || record?.collectionName === "_superusers";
  if (isAdminCollection.value && !isSuper) return;

  const authRedirect = localStorage.getItem("authRedirect");
  if (authRedirect) {
    localStorage.removeItem("authRedirect");
    navigateTo(authRedirect);
  } else {
    navigateTo(isAdminCollection.value ? "/admin" : config?.nuxtBase?.afterLoginURL || "/");
  }
});
</script>

<style>
.gradient {
  background-image: linear-gradient(
    rgba(201, 201, 201, 0.09),
    rgba(0, 0, 0, 0.077)
  );
  background-repeat: no-repeat;
}
#__nuxt {
  height: 100vh !important;
}
.login-btn {
  letter-spacing: 0.5px;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.login-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.image-inner-shadow {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 24px;
  pointer-events: none;
}
.image-inner-shadow--left {
  left: 0;
  box-shadow: inset 12px 0 16px -8px rgba(0, 0, 0, 0.4);
}
.image-inner-shadow--right {
  right: 0;
  box-shadow: inset -12px 0 16px -8px rgba(0, 0, 0, 0.4);
}
.image-overlay-breadcrumbs {
  padding: 0;
}
.image-overlay-breadcrumbs :deep(.v-breadcrumbs-item) {
  color: rgba(255, 255, 255, 0.55);
  font-size: 0.85rem;
  font-weight: 400;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.4);
}
.image-overlay-breadcrumbs :deep(.v-breadcrumbs-divider) {
  color: rgba(255, 255, 255, 0.35);
}
</style>

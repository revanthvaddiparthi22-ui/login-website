(() => {
  "use strict";

  const STORAGE_KEYS = {
    USERS: "aurora_demo_users",
    SESSION: "aurora_demo_session",
    THEME: "aurora_theme",
  };

  const DEMO_USER = {
    name: "Demo User",
    email: "demo@aurora.dev",
    passwordHash: hashPassword("Demo@1234"),
  };

  // DOM References
  const el = {
    html: document.documentElement,
    themeToggle: document.getElementById("themeToggle"),
    authView: document.getElementById("authView"),
    dashboardView: document.getElementById("dashboardView"),
    tabSignIn: document.getElementById("tabSignIn"),
    tabSignUp: document.getElementById("tabSignUp"),
    statusBanner: document.getElementById("statusBanner"),
    signInForm: document.getElementById("signInForm"),
    signUpForm: document.getElementById("signUpForm"),
    forgotForm: document.getElementById("forgotForm"),
    signInEmail: document.getElementById("signInEmail"),
    signInPassword: document.getElementById("signInPassword"),
    rememberMe: document.getElementById("rememberMe"),
    fillDemoBtn: document.getElementById("fillDemoBtn"),
    forgotPasswordBtn: document.getElementById("forgotPasswordBtn"),
    backToSignInBtn: document.getElementById("backToSignInBtn"),
    signInSubmit: document.getElementById("signInSubmit"),
    signUpName: document.getElementById("signUpName"),
    signUpEmail: document.getElementById("signUpEmail"),
    signUpPassword: document.getElementById("signUpPassword"),
    signUpConfirm: document.getElementById("signUpConfirm"),
    acceptTerms: document.getElementById("acceptTerms"),
    signUpSubmit: document.getElementById("signUpSubmit"),
    strengthBar: document.getElementById("strengthBar"),
    strengthText: document.getElementById("strengthText"),
    forgotEmail: document.getElementById("forgotEmail"),
    userAvatar: document.getElementById("userAvatar"),
    welcomeHeading: document.getElementById("welcomeHeading"),
    userEmailText: document.getElementById("userEmailText"),
    persistenceMode: document.getElementById("persistenceMode"),
    lastLoginTime: document.getElementById("lastLoginTime"),
    signOutBtn: document.getElementById("signOutBtn"),
  };

  // Safe storage helpers
  function readStorage(store, key, fallback = null) {
    try {
      const raw = store.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(store, key, value) {
    try {
      store.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function removeStorage(store, key) {
    try {
      store.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }

  // Lightweight deterministic hash for demo user storage (not for production auth)
  function hashPassword(input) {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
      hash ^= input.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  function getUsers() {
    const users = readStorage(localStorage, STORAGE_KEYS.USERS, []);
    const hasDemo = users.some((u) => u.email === DEMO_USER.email);
    if (!hasDemo) {
      users.push(DEMO_USER);
      writeStorage(localStorage, STORAGE_KEYS.USERS, users);
    }
    return users;
  }

  function getActiveSession() {
    return (
      readStorage(localStorage, STORAGE_KEYS.SESSION) ||
      readStorage(sessionStorage, STORAGE_KEYS.SESSION)
    );
  }

  function saveSession(user, remember) {
    const session = {
      name: user.name,
      email: user.email,
      remember: Boolean(remember),
      signedInAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    clearSession();
    writeStorage(remember ? localStorage : sessionStorage, STORAGE_KEYS.SESSION, session);
    return session;
  }

  function clearSession() {
    removeStorage(localStorage, STORAGE_KEYS.SESSION);
    removeStorage(sessionStorage, STORAGE_KEYS.SESSION);
  }

  // Theme management
  function initTheme() {
    const saved = readStorage(localStorage, STORAGE_KEYS.THEME);
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (prefersDark ? "dark" : "light");
    el.html.setAttribute("data-theme", theme);
  }

  function toggleTheme() {
    const current = el.html.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    el.html.setAttribute("data-theme", next);
    writeStorage(localStorage, STORAGE_KEYS.THEME, next);
  }

  // UI Helpers
  function showStatus(message, type = "error") {
    el.statusBanner.textContent = message;
    el.statusBanner.className = `status-banner ${type}`;
  }

  function clearStatus() {
    el.statusBanner.textContent = "";
    el.statusBanner.className = "status-banner hidden";
  }

  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.toggle("invalid", Boolean(message));
  }

  function clearAllErrors() {
    document.querySelectorAll(".field-error").forEach((node) => {
      node.textContent = "";
    });
    document.querySelectorAll("input.invalid").forEach((input) => {
      input.classList.remove("invalid");
    });
  }

  function setButtonLoading(button, isLoading) {
    const spinner = button.querySelector(".spinner");
    button.disabled = isLoading;
    if (spinner) spinner.classList.toggle("hidden", !isLoading);
  }

  function switchView(mode) {
    clearStatus();
    clearAllErrors();

    const forms = {
      signin: el.signInForm,
      signup: el.signUpForm,
      forgot: el.forgotForm,
    };

    Object.entries(forms).forEach(([key, form]) => {
      form.classList.toggle("hidden", key !== mode);
    });

    const isSignIn = mode === "signin";
    const isSignUp = mode === "signup";
    el.tabSignIn.classList.toggle("active", isSignIn);
    el.tabSignUp.classList.toggle("active", isSignUp);
    el.tabSignIn.setAttribute("aria-selected", String(isSignIn));
    el.tabSignUp.setAttribute("aria-selected", String(isSignUp));
    document.title =
      mode === "signup"
        ? "Aurora Auth — Create Account"
        : mode === "forgot"
        ? "Aurora Auth — Reset Password"
        : "Aurora Auth — Sign In";
  }

  function renderDashboard(session) {
    el.authView.classList.add("hidden");
    el.dashboardView.classList.remove("hidden");

    const initial = (session.name || session.email || "U").trim().charAt(0).toUpperCase();
    el.userAvatar.textContent = initial;
    el.welcomeHeading.textContent = `Welcome back, ${session.name}`;
    el.userEmailText.textContent = session.email;
    el.persistenceMode.textContent = session.remember ? "Remembered (localStorage)" : "Browser session";
    el.lastLoginTime.textContent = session.signedInAt || "Just now";
    document.title = "Aurora — Workspace";
  }

  function renderAuth() {
    el.dashboardView.classList.add("hidden");
    el.authView.classList.remove("hidden");
    switchView("signin");
  }

  // Validation
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function evaluatePassword(password) {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    const levels = [
      { width: "0%", color: "transparent", label: "Use 8+ chars with upper, lower & number" },
      { width: "25%", color: "var(--danger)", label: "Weak password" },
      { width: "50%", color: "var(--warning)", label: "Fair password" },
      { width: "75%", color: "#3b82f6", label: "Good password" },
      { width: "100%", color: "var(--success)", label: "Strong password" },
    ];
    return { score, ...levels[password ? Math.max(1, score) : 0] };
  }

  // Event Handlers
  function handleSignIn(event) {
    event.preventDefault();
    clearStatus();
    clearAllErrors();

    const email = el.signInEmail.value.trim().toLowerCase();
    const password = el.signInPassword.value;
    let valid = true;

    if (!isValidEmail(email)) {
      setFieldError(el.signInEmail, "signInEmailError", "Please enter a valid email address.");
      valid = false;
    }
    if (!password) {
      setFieldError(el.signInPassword, "signInPasswordError", "Please enter your password.");
      valid = false;
    }
    if (!valid) return;

    setButtonLoading(el.signInSubmit, true);

    setTimeout(() => {
      setButtonLoading(el.signInSubmit, false);
      const users = getUsers();
      const matched = users.find(
        (u) => u.email === email && u.passwordHash === hashPassword(password)
      );

      if (!matched) {
        showStatus("Invalid email or password. Try the demo account or create a new one.");
        return;
      }

      const session = saveSession(matched, el.rememberMe.checked);
      renderDashboard(session);
    }, 450);
  }

  function handleSignUp(event) {
    event.preventDefault();
    clearStatus();
    clearAllErrors();

    const name = el.signUpName.value.trim();
    const email = el.signUpEmail.value.trim().toLowerCase();
    const password = el.signUpPassword.value;
    const confirm = el.signUpConfirm.value;
    const accepted = el.acceptTerms.checked;
    let valid = true;

    if (name.length < 2) {
      setFieldError(el.signUpName, "signUpNameError", "Please enter your full name.");
      valid = false;
    }
    if (!isValidEmail(email)) {
      setFieldError(el.signUpEmail, "signUpEmailError", "Please enter a valid email address.");
      valid = false;
    }
    if (evaluatePassword(password).score < 3) {
      setFieldError(
        el.signUpPassword,
        "signUpPasswordError",
        "Password must be at least 8 characters and mix cases and numbers."
      );
      valid = false;
    }
    if (password !== confirm) {
      setFieldError(el.signUpConfirm, "signUpConfirmError", "Passwords do not match.");
      valid = false;
    }
    if (!accepted) {
      setFieldError(el.acceptTerms, "acceptTermsError", "You must accept the terms to continue.");
      valid = false;
    }
    if (!valid) return;

    setButtonLoading(el.signUpSubmit, true);

    setTimeout(() => {
      setButtonLoading(el.signUpSubmit, false);
      const users = getUsers();
      if (users.some((u) => u.email === email)) {
        setFieldError(el.signUpEmail, "signUpEmailError", "An account with this email already exists.");
        return;
      }

      const newUser = { name, email, passwordHash: hashPassword(password) };
      users.push(newUser);
      writeStorage(localStorage, STORAGE_KEYS.USERS, users);

      const session = saveSession(newUser, true);
      el.signUpForm.reset();
      updateStrengthMeter("");
      renderDashboard(session);
    }, 450);
  }

  function handleForgot(event) {
    event.preventDefault();
    clearStatus();
    clearAllErrors();

    const email = el.forgotEmail.value.trim().toLowerCase();
    if (!isValidEmail(email)) {
      setFieldError(el.forgotEmail, "forgotEmailError", "Please enter a valid email address.");
      return;
    }

    showStatus(
      `If an account exists for ${email}, a password reset link has been simulated.`,
      "success"
    );
    el.forgotForm.reset();
  }

  function updateStrengthMeter(password) {
    const result = evaluatePassword(password);
    el.strengthBar.style.width = result.width;
    el.strengthBar.style.backgroundColor = result.color;
    el.strengthText.textContent = result.label;
  }

  function bindPasswordToggles() {
    document.querySelectorAll(".toggle-pw").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.target);
        if (!target) return;
        const isHidden = target.type === "password";
        target.type = isHidden ? "text" : "password";
        btn.textContent = isHidden ? "Hide" : "Show";
        btn.setAttribute("aria-pressed", String(isHidden));
        btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
      });
    });
  }

  function bindSSO() {
    document.querySelectorAll(".sso-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const provider = btn.dataset.provider || "SSO";
        const session = saveSession(
          { name: `${provider} User`, email: `user@${provider.toLowerCase()}.example` },
          el.rememberMe.checked
        );
        renderDashboard(session);
      });
    });
  }

  function init() {
    initTheme();
    getUsers(); // Ensure demo user exists

    el.themeToggle.addEventListener("click", toggleTheme);
    el.tabSignIn.addEventListener("click", () => switchView("signin"));
    el.tabSignUp.addEventListener("click", () => switchView("signup"));
    el.forgotPasswordBtn.addEventListener("click", () => switchView("forgot"));
    el.backToSignInBtn.addEventListener("click", () => switchView("signin"));

    el.fillDemoBtn.addEventListener("click", () => {
      el.signInEmail.value = "demo@aurora.dev";
      el.signInPassword.value = "Demo@1234";
      clearAllErrors();
      clearStatus();
    });

    el.signUpPassword.addEventListener("input", (e) => updateStrengthMeter(e.target.value));
    el.signInForm.addEventListener("submit", handleSignIn);
    el.signUpForm.addEventListener("submit", handleSignUp);
    el.forgotForm.addEventListener("submit", handleForgot);

    el.signOutBtn.addEventListener("click", () => {
      clearSession();
      el.signInForm.reset();
      renderAuth();
    });

    bindPasswordToggles();
    bindSSO();

    const activeSession = getActiveSession();
    if (activeSession) {
      renderDashboard(activeSession);
    } else {
      renderAuth();
    }
  }

  init();
})();

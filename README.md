# Aurora Login Website

A responsive, accessible login and registration website built with vanilla HTML, CSS, and JavaScript.

## Features

- **Sign In & Create Account**: Tabbed authentication card with inline validation and loading states.
- **Password Utilities**: Show/hide password toggles, confirmation matching, and a real-time password strength meter.
- **Forgot Password Flow**: Simulated password-reset request form.
- **Session Persistence**: Supports **Remember me** (`localStorage`) vs. browser-session (`sessionStorage`) and renders a post-login workspace view with Sign Out.
- **Light & Dark Theme**: System-aware theme toggle persisted in `localStorage`.
- **Demo Account**: Pre-seeded credentials (`demo@aurora.dev` / `Demo@1234`) plus a one-click **Use demo account** button.

## Running Locally

Open `index.html` directly in any web browser, or serve the folder with any static file server.

> **Note:** Account and session data are stored locally in the browser for UI demonstration purposes. Connect a real backend authentication service (such as OAuth/OIDC or a session API) before deploying to production.

"use client";

import { useState } from "react";
import { Waves } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function getAuthErrorMessage(error) {
  const messages = {
    "auth/account-exists-with-different-credential":
      "An account already exists with this email. Try the other sign-in method.",
    "auth/email-already-in-use":
      "An account already exists with this email. Sign in instead.",
    "auth/invalid-credential":
      "Those sign-in details weren’t recognized. Check them and try again.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/operation-not-allowed":
      "This sign-in method isn’t enabled in Firebase Authentication.",
    "auth/popup-closed-by-user": "The Google sign-in window was closed.",
    "auth/too-many-requests":
      "Too many attempts. Wait a little while, then try again.",
    "auth/weak-password": "Choose a password with at least 6 characters.",
  };

  return messages[error.code] || error.message || "Sign-in failed. Please try again.";
}

export default function SignInPage() {
  const {
    authError,
    signInWithGoogle,
    signInWithEmail,
    createEmailAccount,
  } = useAuth();
  const [mode, setMode] = useState("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleGoogleSignIn() {
    setError("");
    setSubmitting(true);

    try {
      await signInWithGoogle();
    } catch (signInError) {
      setError(getAuthErrorMessage(signInError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEmailSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "create-account") {
        await createEmailAccount(email.trim(), password);
      } else {
        await signInWithEmail(email.trim(), password);
      }
    } catch (signInError) {
      setError(getAuthErrorMessage(signInError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="signin-page">
      <section className="signin-card" aria-labelledby="signin-title">
        <div className="signin-brand">
          <span className="brand-icon">
            <Waves size={22} />
          </span>
          <span className="signin-brand-name">
            coast<span className="brand-light">watch</span>
            <small>COMMUNITY COASTAL CARE</small>
          </span>
        </div>

        <span className="eyebrow">YOUR COAST. YOUR COMMUNITY.</span>
        <h1 id="signin-title">
          {mode === "create-account" ? "Join CoastWatch" : "Welcome back"}
        </h1>
        <p className="signin-description">
          Sign in to explore community reports and coastal events.
        </p>

        {authError && (
          <p className="auth-message auth-message-error" role="alert">
            {authError}
          </p>
        )}

        <button
          className="auth-google-button"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={submitting || Boolean(authError)}
        >
          <span className="google-mark" aria-hidden="true">G</span>
          Continue with Google
        </button>

        <div className="auth-divider"><span>or continue with email</span></div>

        <form className="auth-form" onSubmit={handleEmailSubmit}>
          <label htmlFor="signin-email">Email address</label>
          <input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="signin-password">Password</label>
          <input
            id="signin-password"
            name="password"
            type="password"
            autoComplete={mode === "create-account" ? "new-password" : "current-password"}
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
            required
          />

          {error && (
            <p className="auth-message auth-message-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={submitting || Boolean(authError)}
          >
            {submitting
              ? "Please wait..."
              : mode === "create-account"
                ? "Create account"
                : "Sign in with email"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "create-account"
            ? "Already have an account?"
            : "New to CoastWatch?"}{" "}
          <button
            type="button"
            onClick={() => {
              setError("");
              setMode((current) =>
                current === "create-account" ? "sign-in" : "create-account"
              );
            }}
          >
            {mode === "create-account" ? "Sign in" : "Create an account"}
          </button>
        </p>
        <p className="auth-privacy-note">
          Sign in is required to access reports, events, and the community dashboard.
        </p>
      </section>
    </main>
  );
}

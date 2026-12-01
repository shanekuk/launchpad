import { useEffect, useState, type SubmitEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./AuthPage.css";
import { useAuth } from "../auth/AuthProvider";

type Mode = "login" | "signup";

export default function AuthPage() {
    const { user, loading, signIn, signUp, signInWithGoogle } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const mode: Mode = searchParams.get("mode") === "signup" ? "signup" : "login";
    const isSignUp = mode === "signup";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    useEffect(() => {
        if (!loading && user) navigate("/", { replace: true });
    }, [loading, user, navigate]);

    function switchMode(next: Mode) {
        if (next === mode) return;
        setSearchParams(next === "signup" ? { mode: "signup" } : {}, { replace: true });

        setPassword("");
        setConfirmPassword("");
        setError(null);
        setNotice(null);
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setNotice(null);

        if (isSignUp && password !== confirmPassword) {
            setError("Passwords don't match");
            return;
        }

        setSubmitting(true);
        const message = isSignUp ? await signUp(email.trim(), password) : await signIn(email.trim(), password);
        setSubmitting(false);

        if (message) {
            setError(message);
            return;
        }

        // For unconfirmed emails
        if (isSignUp) {
            setNotice(`If you don't have an account yet, we've sent a confirmation link to ${email.trim()}.`)
        }
    }

    async function handleGoogle() {
        setError(null);
        setNotice(null);

        const message = await signInWithGoogle();
        if (message) setError(message);
    }

    const busy = submitting || loading;

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1 className="auth-title">LA Launchpad</h1>

                <div className="auth-body">
                    <div role="tablist" aria-label="Log in or Sign up" className="auth-tabs">
                        <TabButton label="Log In" selected={!isSignUp} onClick={() => switchMode("login")} />
                        <TabButton label="Sign Up" selected={isSignUp} onClick={() => switchMode("signup")} />
                    </div>

                    {/* Temp form */}
                    <form id="auth-panel" className="auth-form" onSubmit={handleSubmit}>
                        <input 
                            className="auth-input"
                            type="email"
                            placeholder="Email"
                            aria-label="Email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <input 
                            className="auth-input"
                            type="password"
                            placeholder="Password"
                            aria-label="Password"
                            autoComplete={isSignUp ? "new-password" : "current-password"}
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        {isSignUp && (
                            <input 
                                className="auth-input"
                                type="password"
                                placeholder="Confirm password"
                                aria-label="Confirm password"
                                autoComplete="new-password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        )}

                        {error && (
                            <p role="alert" className="auth-message auth-message-error">
                                {error}
                            </p>
                        )}

                        {notice && (
                            <p role="status" className="auth-message auth-message-notice">
                                {notice}
                            </p>
                        )}

                        <button type="submit" className="auth-button auth-button-primary" disabled={busy}>
                            {submitting ? "Please wait... " : isSignUp? "Create Account" : "Log In"}
                        </button>
                    </form>

                    <div className="auth-divider">or</div>

                    <button 
                        type="button" 
                        className="auth-button auth-button-secondary" 
                        onClick={handleGoogle}
                        disabled={busy}
                    >
                        <GoogleLogo />
                        {isSignUp ? "Sign up with Google" : "Continue with Google"}
                    </button>
                </div>
            </div>
        </div>
    );
}

type TabButtonProps = {
    label: string;
    selected: boolean;
    onClick: () => void;
};

function TabButton({ label, selected, onClick}: TabButtonProps) {
    return (
        <button 
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls="auth-panel"
            className={selected ? "auth-tab active" : "auth-tab"}
            onClick={onClick}
        >
            {label}
        </button>
    );
}

// google's official "G", copied from their Sign in with Google button generator. Don't change the colors or proportions (branding rules).
function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
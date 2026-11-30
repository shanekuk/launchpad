import { useEffect, useState, type SubmitEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./AuthPage.css";
import { useAuth } from "../auth/AuthProvider";

type Mode = "login" | "signup";

export default function AuthPage() {
    const { user, loading, signIn, signUp } = useAuth();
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
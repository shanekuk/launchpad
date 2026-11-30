import { useSearchParams } from "react-router-dom";
import "./AuthPage.css";

type Mode = "login" | "signup";

export default function AuthPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const mode: Mode = searchParams.get("mode") === "signup" ? "signup" : "login";
    const isSignUp = mode === "signup";

    function switchMode(next: Mode) {
        if (next === mode) return;
        setSearchParams(next === "signup" ? { mode: "signup" } : {}, { replace: true });
    }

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
                    <div id="auth-panel" role="tabpanel">
                        {isSignUp ? "Sign up form" : "Log in form"}
                    </div>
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
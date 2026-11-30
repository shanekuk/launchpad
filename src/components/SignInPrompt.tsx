import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";

type Props = {
  open: boolean;
  error: string | null;
  onSignIn: () => void;
  onClose: () => void;
};

// Popup shown when someone who isn't signed in tries to save an opportunity.
// Same look as LocationPrompt.
export default function SignInPrompt({ open, error, onSignIn, onClose }: Props) {
  const [redirecting, setRedirecting] = useState(false);

  // reset the button each time the popup opens, or if sign-in failed
  useEffect(() => {
    if (open || error) setRedirecting(false);
  }, [open, error]);

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.4)",
        display: "grid",
        placeItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-in-prompt-title"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "white",
          borderRadius: 16,
          padding: 24,
          width: "min(380px, 90vw)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
          fontFamily: "system-ui, sans-serif",
          color: "#0f172a",
        }}
      >
        <Bookmark size={24} />
        <h2 id="sign-in-prompt-title" style={{ margin: "10px 0 8px", fontSize: 18 }}>
          Sign in to save opportunities
        </h2>
        <p style={{ margin: "0 0 20px", color: "#475569", fontSize: 14, lineHeight: 1.5 }}>
          {error
            ? `Sign-in didn't work: ${error}`
            : "Your saved opportunities will be on the Saved page, on any device you sign in on."}
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              border: "1px solid #cbd5e1",
              background: "white",
              color: "#0f172a",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Not now
          </button>
          <button
            type="button"
            autoFocus
            disabled={redirecting}
            onClick={() => {
              setRedirecting(true);
              onSignIn();
            }}
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              border: "none",
              background: "#0f172a",
              color: "white",
              fontSize: 14,
              fontWeight: 500,
              cursor: redirecting ? "wait" : "pointer",
            }}
          >
            {redirecting ? "Opening Google…" : "Continue with Google"}
          </button>
        </div>
      </div>
    </div>
  );
}
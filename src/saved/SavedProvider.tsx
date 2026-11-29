import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../auth/AuthProvider";
import SignInPrompt from "../components/SignInPrompt";

type SavedContextValue = {
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSave: (id: string) => Promise<void>;
  openSignIn: () => void; // shows the "Sign in to save" popup
  loading: boolean; // true until we know what this user has saved
};

const SavedContext = createContext<SavedContextValue | null>(null);

// Google sign-in leaves the page, so remember which opportunity they were
// trying to save and save it once they come back signed in.
const PENDING_SAVE_KEY = "launchpad:pendingSave";

export function SavedProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [idsLoading, setIdsLoading] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Load this user's saved ids whenever who's signed in changes.
  useEffect(() => {
    if (!user) {
      setSavedIds([]);
      return;
    }

    const userId = user.id;
    let cancelled = false;

    async function load() {
      setIdsLoading(true);
      const { data, error } = await supabase
        .from("saved_opportunities")
        .select("opportunity_id")
        .eq("user_id", userId);

      if (cancelled) return;
      if (error) {
        setToast("Couldn't load your saved opportunities.");
        setIdsLoading(false);
        return;
      }

      const ids = data.map((row) => row.opportunity_id as string);

      // Finish a save that was started before signing in.
      const pendingId = sessionStorage.getItem(PENDING_SAVE_KEY);
      sessionStorage.removeItem(PENDING_SAVE_KEY);
      if (pendingId && !ids.includes(pendingId)) {
        const { error: insertError } = await supabase
          .from("saved_opportunities")
          .insert({ user_id: userId, opportunity_id: pendingId });
        if (!insertError) ids.push(pendingId);
      }

      if (cancelled) return;
      setSavedIds(ids);
      setIdsLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // hide the error message after 4 seconds
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  function isSaved(id: string) {
    return savedIds.includes(id);
  }

  async function toggleSave(id: string) {
    // Not signed in → ask them to sign in first.
    if (!user) {
      sessionStorage.setItem(PENDING_SAVE_KEY, id);
      setSignInError(null);
      setShowSignIn(true);
      return;
    }

    const wasSaved = savedIds.includes(id);

    // Update the screen right away, then tell Supabase.
    setSavedIds((prev) => (wasSaved ? prev.filter((x) => x !== id) : [...prev, id]));

    const { error } = wasSaved
      ? await supabase
          .from("saved_opportunities")
          .delete()
          .eq("user_id", user.id)
          .eq("opportunity_id", id)
      : await supabase
          .from("saved_opportunities")
          .insert({ user_id: user.id, opportunity_id: id });

    // 23505 = already saved (e.g. in another tab), so it's fine.
    if (error && error.code !== "23505") {
      // undo the change on screen
      setSavedIds((prev) => (wasSaved ? [...prev, id] : prev.filter((x) => x !== id)));
      setToast(wasSaved ? "Couldn't unsave. Try again." : "Couldn't save. Try again.");
    }
  }

  function openSignIn() {
    sessionStorage.removeItem(PENDING_SAVE_KEY);
    setSignInError(null);
    setShowSignIn(true);
  }

  function closeSignIn() {
    sessionStorage.removeItem(PENDING_SAVE_KEY);
    setShowSignIn(false);
  }

  async function handleSignIn() {
    // On success the browser goes to Google, so nothing after this runs.
    const message = await signInWithGoogle();
    if (message) setSignInError(message);
  }

  return (
    <SavedContext.Provider
      value={{
        savedIds,
        isSaved,
        toggleSave,
        openSignIn,
        loading: authLoading || idsLoading,
      }}
    >
      {children}

      <SignInPrompt
        open={showSignIn}
        error={signInError}
        onSignIn={handleSignIn}
        onClose={closeSignIn}
      />

      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 16px",
            borderRadius: 10,
            background: "#0f172a",
            color: "white",
            fontFamily: "system-ui, sans-serif",
            fontSize: 14,
            boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
            zIndex: 1000,
          }}
        >
          {toast}
        </div>
      )}
    </SavedContext.Provider>
  );
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used inside SavedProvider");
  return ctx;
}
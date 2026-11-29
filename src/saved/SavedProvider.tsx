import { createContext, useContext, useState, type ReactNode } from "react";

type SavedContextValue = {
  isSaved: (id: string) => boolean;
  toggleSave: (id: string) => void;
};

const SavedContext = createContext<SavedContextValue | null>(null);

export function SavedProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  function isSaved(id: string) {
    return savedIds.includes(id);
  }

  function toggleSave(id: string) {
    if (isSaved(id)) {
      setSavedIds(savedIds.filter((x) => x !== id));
    } else {
      setSavedIds([...savedIds, id]);
    }
  }

  return (
    <SavedContext.Provider value={{ isSaved, toggleSave }}>
      {children}
    </SavedContext.Provider>
  );
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used inside SavedProvider");
  return ctx;
}

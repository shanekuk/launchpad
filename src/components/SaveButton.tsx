import { Bookmark } from "lucide-react";
import { useSaved } from "../saved/SavedProvider";

export default function SaveButton({
  opportunityId,
  variant = "icon",
}: {
  opportunityId: string;
  variant?: "icon" | "full";
}) {
  const { isSaved, toggleSave } = useSaved();
  const saved = isSaved(opportunityId);

  function handleClick(e: React.MouseEvent) {
    e.stopPropagation();
    toggleSave(opportunityId);
  }

  if (variant === "full") {
    return (
      <button
        onClick={handleClick}
        aria-pressed={saved}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "10px 18px",
          height: 40,
          boxSizing: "border-box",
          borderRadius: 999,
          border: "none",
          boxShadow: "inset 0 0 0 1.5px #0f172a",
          background: saved ? "#0f172a" : "white",
          color: saved ? "white" : "#0f172a",
          fontFamily: "inherit",
          fontSize: 14,
          fontWeight: 500,
          cursor: "pointer",
        }}
      >
        <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save opportunity"}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? "Unsave opportunity" : "Save opportunity"}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: 4,
        color: "#0f172a",
      }}
    >
      <Bookmark size={22} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

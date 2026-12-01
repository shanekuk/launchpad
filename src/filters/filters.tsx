import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useOpportunities } from "../hooks/useOpportunities";
import "../css/Filters.css";

function parseTags(areas: string | null): string[] {
  return (areas ?? "")
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean);
}

// Dropdown: a trigger plus a menu that closes on outside click or Escape.
function Dropdown({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onMouseDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="flt-dropdown" ref={ref}>
      <button
        type="button"
        className="flt-trigger"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        <span>{label}</span>
        <ChevronDown size={22} />
      </button>
      {open && <div className="flt-menu">{children}</div>}
    </div>
  );
}

type Applied = { query: string; tags: string[] };

function Filters() {
  const { opportunities, isLoading, error } = useOpportunities();

  const [searchText, setSearchText] = useState("");
  const [selected, setSelected] = useState<string[]>([]); // checked causes
  const [applied, setApplied] = useState<Applied | null>(null); // null = nothing submitted yet

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    opportunities.forEach(o =>
      parseTags(o.areas_of_interest).forEach(tag => tags.add(tag))
    );
    return [...tags].sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  const visible = useMemo(() => {
    if (applied === null) return [];
    const q = applied.query.toLowerCase();

    return opportunities.filter(o => {
      // causes: OR (at least one selected), ignored if none checked
      const matchesTags =
        applied.tags.length === 0 ||
        parseTags(o.areas_of_interest).some(tag => applied.tags.includes(tag));

      // search text: partial match on name or areas of interest, ignoring case
      const matchesQuery =
        q === "" ||
        o.organization.toLowerCase().includes(q) ||
        (o.areas_of_interest ?? "").toLowerCase().includes(q);

      return matchesTags && matchesQuery;
    });
  }, [opportunities, applied]);

  function toggleTag(tag: string) {
    setSelected(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }

  const nothingEntered = searchText.trim() === "" && selected.length === 0;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (nothingEntered) return;
    setApplied({ query: searchText.trim(), tags: selected });
  }

  function handleClear() {
    setSearchText("");
    setSelected([]);
    setApplied(null);
  }

  const causesLabel =
    selected.length === 0
      ? "Any Causes"
      : selected.length === 1
        ? selected[0]
        : `${selected.length} causes`;

  return (
    <div className="flt-page">
      <form onSubmit={handleSubmit}>
        <input
          className="flt-search"
          type="search"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          placeholder="Search"
        />

        <div className="flt-card">
          <span className="flt-col-title">Causes</span>
          <Dropdown label={causesLabel}>
            <div className="flt-menu-list">
              {allTags.map(tag => (
                <label key={tag} className="flt-check">
                  <input
                    type="checkbox"
                    checked={selected.includes(tag)}
                    onChange={() => toggleTag(tag)}
                  />
                  {tag}
                </label>
              ))}
            </div>
          </Dropdown>
        </div>

        <div className="flt-actions">
          <button type="submit" className="flt-primary" disabled={nothingEntered}>
            Show opportunities
          </button>
          <button type="button" className="flt-secondary" onClick={handleClear}>
            Clear
          </button>
        </div>
      </form>

      {isLoading && <p className="flt-note">Loading opportunities…</p>}
      {error && <p className="flt-note">Couldn't load opportunities: {error}</p>}

      {applied !== null && (
        <>
          <h2 className="flt-heading">Opportunities for you</h2>
          <p className="flt-count">
            {visible.length} {visible.length === 1 ? "opportunity" : "opportunities"}
          </p>
          {visible.length === 0 && <p>No matches. Try a different filter.</p>}

          <div className="flt-grid">
            {visible.map(o => (
              <article key={o.id} className="flt-opp">
                <div className="flt-opp-img" />
                <div className="flt-opp-body">
                  <span className="flt-opp-cause">
                    {parseTags(o.areas_of_interest)[0] ?? ""}
                  </span>                  <h3 className="flt-opp-title">
                    {o.link ? (
                      <a href={o.link} target="_blank" rel="noreferrer">
                        {o.organization}
                      </a>
                    ) : (
                      o.organization
                    )}
                  </h3>
                  <p className="flt-opp-desc">{o.description}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Filters;
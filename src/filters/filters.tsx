import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useOpportunities } from "../hooks/useOpportunities";

function parseTags(areas: string | null): string[] {
  return (areas ?? "")
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean);
}

type Applied = { query: string; tags: string[] };

function Filters() {
  const { opportunities, isLoading, error } = useOpportunities();

  const [searchText, setSearchText] = useState(""); // search bar text
  const [selected, setSelected] = useState<string[]>([]); // checked interest boxes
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
      // interest checkboxes: OR (at least one selected tag), ignored if none checked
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

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const query = searchText.trim();
    if (query === "" && selected.length === 0) return;
    setApplied({ query, tags: selected });
  }

  function handleClear() {
    setSearchText("");
    setSelected([]);
    setApplied(null);
  }

  const nothingEntered = searchText.trim() === "" && selected.length === 0;

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input
          type="search"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          placeholder="Search by name or interest"
        />

        <details>
          <summary>
            Filter by interest{selected.length > 0 && ` (${selected.length})`}
          </summary>

          {allTags.map(tag => (
            <label key={tag} style={{ display: "block" }}>
              <input
                type="checkbox"
                checked={selected.includes(tag)}
                onChange={() => toggleTag(tag)}
              />
              {tag}
            </label>
          ))}
        </details>

        <button type="submit" disabled={nothingEntered}>
          Show opportunities
        </button>
        <button type="button" onClick={handleClear}>
          Clear
        </button>
      </form>

      {isLoading && <p>Loading opportunities…</p>}
      {error && <p>Couldn't load opportunities: {error}</p>}

      {applied !== null && (
        <>
          <p>{visible.length} opportunities</p>
          {visible.length === 0 && <p>No matches. Try a different filter.</p>}
          {visible.map(o => (
            <div key={o.id}>
              <h3>{o.organization}</h3>
              <p>{o.description}</p>
              <p>{o.areas_of_interest}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default Filters;
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { fetchOpportunities } from "../api/opportunities";
import type { Opportunity } from "../types";

function parseTags(areas: string | null): string[] {
  return (areas ?? "")
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean);
}

function Filters() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [selected, setSelected] = useState<string[]>([]); // boxes currently checked
  const [applied, setApplied] = useState<string[] | null>(null); // null = nothing submitted yet
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOpportunities()
      .then(setOpportunities)
      .catch(err => setError(err.message));
  }, []);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    opportunities.forEach(o =>
      parseTags(o.areas_of_interest).forEach(tag => tags.add(tag))
    );
    return [...tags].sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  // OR filter, only computed after the user submits
  const visible = useMemo(() => {
    if (applied === null) return [];
    return opportunities.filter(o =>
      parseTags(o.areas_of_interest).some(tag => applied.includes(tag))
    );
  }, [opportunities, applied]);

  function toggleTag(tag: string) {
    setSelected(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (selected.length === 0) return;
    setApplied(selected);
  }

  function handleClear() {
    setSelected([]);
    setApplied(null);
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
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

        <button type="submit" disabled={selected.length === 0}>
          Show opportunities
        </button>
        <button type="button" onClick={handleClear}>
          Clear
        </button>
      </form>

      {error && <p>Couldn't load opportunities: {error}</p>}

      {applied !== null && (
        <>
          <p>{visible.length} opportunities</p>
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
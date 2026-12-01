import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useOpportunities } from "../hooks/useOpportunities";
import { useUserLocation } from "../hooks/useUserLocation";
import { distanceMiles, formatMiles } from "../lib/distance";
import type { Opportunity } from "../types";

function parseTags(areas: string | null): string[] {
  return (areas ?? "")
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean);
}

type Applied = { query: string; tags: string[]; maxMiles: number | null };

function Filters() {
  const { opportunities, isLoading, error } = useOpportunities();
  const { location, status, requestLocation } = useUserLocation();

  const [searchText, setSearchText] = useState(""); // search bar text
  const [selected, setSelected] = useState<string[]>([]); // checked interest boxes
  const [sliderValue, setSliderValue] = useState<number | null>(null); // null = farthest
  const [applied, setApplied] = useState<Applied | null>(null); // null = nothing submitted yet

  // ---------- INTEREST FILTER ----------

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    opportunities.forEach(o =>
      parseTags(o.areas_of_interest).forEach(tag => tags.add(tag))
    );
    return [...tags].sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  function toggleTag(tag: string) {
    setSelected(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }

  // ---------- LOCATION FILTER ----------

  // distance in miles from the user to each opportunity
  const distances = useMemo(() => {
    const map = new Map<Opportunity["id"], number>();
    if (!location) return map;
    opportunities.forEach(o => {
      if (o.lat == null || o.lng == null) return;
      map.set(o.id, distanceMiles(location, { lat: o.lat, lng: o.lng }));
    });
    return map;
  }, [opportunities, location]);

  // slider ends: closest opportunity on the left, farthest on the right
  const bounds = useMemo(() => {
    const values = [...distances.values()];
    if (values.length === 0) return null;
    const min = Math.floor(Math.min(...values));
    const max = Math.max(Math.ceil(Math.max(...values)), min + 1);
    return { min, max };
  }, [distances]);

  const maxMiles = bounds ? Math.min(sliderValue ?? bounds.max, bounds.max) : null;
  const distanceActive = bounds !== null && maxMiles !== null && maxMiles < bounds.max;

  // ---------- COMBINED RESULTS ----------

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

      // distance: within the slider's miles, ignored if the slider is at the far right
      const dist = distances.get(o.id);
      const matchesDistance =
        applied.maxMiles === null ||
        (dist !== undefined && dist <= applied.maxMiles);

      return matchesTags && matchesQuery && matchesDistance;
    });
  }, [opportunities, applied, distances]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const query = searchText.trim();
    if (query === "" && selected.length === 0 && !distanceActive) return;
    setApplied({
      query,
      tags: selected,
      maxMiles: distanceActive ? maxMiles : null,
    });
  }

  function handleClear() {
    setSearchText("");
    setSelected([]);
    setSliderValue(null);
    setApplied(null);
  }

  const nothingEntered =
    searchText.trim() === "" && selected.length === 0 && !distanceActive;

  return (
    <div>
      <form onSubmit={handleSubmit}>
        {/* ---------- INTEREST FILTER (top) ---------- */}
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

        {/* ---------- LOCATION FILTER (bottom) ---------- */}
        <div style={{ margin: "12px 0", maxWidth: 400 }}>
          {(status === "idle" || status === "loading") && (
            <p>Finding your location…</p>
          )}
          {(status === "denied" || status === "unavailable") && (
            <p>
              {status === "denied"
                ? "Location is blocked for this site. Allow it in your browser's site settings, then try again."
                : "We couldn't get your location. Check that location services are on."}{" "}
              <button type="button" onClick={() => void requestLocation()}>
                Try again
              </button>
            </p>
          )}
          {bounds && maxMiles !== null && (
            <>
              <label htmlFor="distance">Within {maxMiles} miles</label>
              <input
                id="distance"
                type="range"
                min={bounds.min}
                max={bounds.max}
                step={1}
                value={maxMiles}
                onChange={e => setSliderValue(Number(e.target.value))}
                style={{ display: "block", width: "100%" }}
              />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{bounds.min} mi (closest)</span>
                <span>{bounds.max} mi (farthest)</span>
              </div>
            </>
          )}
        </div>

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
          {visible.map(o => {
            const dist = distances.get(o.id);
            return (
              <div key={o.id}>
                <h3>{o.organization}</h3>
                <p>{o.description}</p>
                <p>{o.areas_of_interest}</p>
                {dist !== undefined && <p>{formatMiles(dist)} away</p>}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

export default Filters;
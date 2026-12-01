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

function milesBetween(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 3958.8;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

type Coords = { lat: number; lng: number };
type Applied = { query: string; tags: string[]; maxMiles: number | null };

function Filters() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [selected, setSelected] = useState<string[]>([]);  
  const [searchText, setSearchText] = useState(""); 
  const [sliderValue, setSliderValue] = useState<number | null>(null); 
  const [applied, setApplied] = useState<Applied | null>(null); 
  const [error, setError] = useState<string | null>(null);

  const [userLoc, setUserLoc] = useState<Coords | null>(null);
  const [locStatus, setLocStatus] = useState<"loading" | "ready" | "denied">(
    "loading"
  );

  useEffect(() => {
    fetchOpportunities()
      .then(setOpportunities)
      .catch(err => setError(err.message));
  }, []);

  // ask the browser for the user's location once
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocStatus("denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocStatus("ready");
      },
      () => setLocStatus("denied")
    );
  }, []);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    opportunities.forEach(o =>
      parseTags(o.areas_of_interest).forEach(tag => tags.add(tag))
    );
    return [...tags].sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  const distances = useMemo(() => {
    const map = new Map<Opportunity["id"], number>();
    if (!userLoc) return map;
    opportunities.forEach(o => {
      if (o.lat == null || o.lng == null) return;
      map.set(o.id, milesBetween(userLoc.lat, userLoc.lng, o.lat, o.lng));
    });
    return map;
  }, [opportunities, userLoc]);

  const bounds = useMemo(() => {
    const values = [...distances.values()];
    if (values.length === 0) return null;
    const min = Math.floor(Math.min(...values));
    const max = Math.max(Math.ceil(Math.max(...values)), min + 1);
    return { min, max };
  }, [distances]);

  const maxMiles = bounds ? Math.min(sliderValue ?? bounds.max, bounds.max) : null;
  const distanceActive = bounds !== null && maxMiles !== null && maxMiles < bounds.max;

  const visible = useMemo(() => {
    if (applied === null) return [];
    const q = applied.query.toLowerCase();

    return opportunities.filter(o => {
      const matchesTags =
        applied.tags.length === 0 ||
        parseTags(o.areas_of_interest).some(tag => applied.tags.includes(tag));

      const matchesQuery =
        q === "" ||
        o.organization.toLowerCase().includes(q) ||
        (o.areas_of_interest ?? "").toLowerCase().includes(q);

      const dist = distances.get(o.id);
      const matchesDistance =
        applied.maxMiles === null ||
        (dist !== undefined && dist <= applied.maxMiles);

      return matchesTags && matchesQuery && matchesDistance;
    });
  }, [opportunities, applied, distances]);

  function toggleTag(tag: string) {
    setSelected(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }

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

        <div style={{ margin: "12px 0", maxWidth: 400 }}>
          {locStatus === "loading" && <p>Finding your location…</p>}
          {locStatus === "denied" && (
            <p>Allow location access in your browser to filter by distance.</p>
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
                {dist !== undefined && <p>{dist.toFixed(1)} miles away</p>}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

export default Filters;
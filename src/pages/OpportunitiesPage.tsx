import { useCallback, useMemo, useState } from "react";
import OpportunityCard from "../components/OpportunityCard";
import OpportunityDetail from "../components/OpportunityDetail";
import FilterDropdown from "../components/FilterDropdown";
import LocationPrompt from "../components/LocationPrompt";
import type { SortOption } from "../components/SortByDistanceDropDown";
import { useOpportunities } from "../hooks/useOpportunities";
import { useUserLocation } from "../hooks/useUserLocation";
import { distanceMiles } from "../lib/distance";
import "../css/SavedPage.css";
import "./OpportunitiesPage.css";

type DistanceFilter = "any" | "1" | "5" | "10" | "25";

const DISTANCE_OPTIONS: { value: DistanceFilter; label: string }[] = [
  { value: "any", label: "Any distance" },
  { value: "1", label: "Within 1mi" },
  { value: "5", label: "Within 5mi" },
  { value: "10", label: "Within 10mi" },
  { value: "25", label: "Within 25mi" },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "closest", label: "Closest distance" },
];

type Pending = { kind: "distance"; value: DistanceFilter } | { kind: "sort"; value: SortOption };

export default function OpportunitiesPage() {
  // ── 1. ALL hooks first ──
  const { opportunities, isLoading, error } = useOpportunities();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { location, status: locationStatus, requestLocation } = useUserLocation({
    requestOnMount: false,
  });

  const [distance, setDistance] = useState<DistanceFilter>("any");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [pending, setPending] = useState<Pending | null>(null);

  const closeLocationPrompt = useCallback(() => setPending(null), []);

  const visible = useMemo(() => {
    let list = opportunities;
    if (distance !== "any" && location) {
      list = list.filter((o) => distanceMiles(location, o) <= Number(distance));
    }
    if (sortBy === "closest" && location) {
      list = [...list].sort((a, b) => distanceMiles(location, a) - distanceMiles(location, b));
    }
    return list;
  }, [opportunities, distance, sortBy, location]);

  // ── 2. plain functions and values ──
  function apply(choice: Pending) {
    if (choice.kind === "distance") setDistance(choice.value);
    else setSortBy(choice.value);
  }

  function choose(choice: Pending) {
    const needsLocation = choice.kind === "distance" ? choice.value !== "any" : choice.value === "closest";
    if (needsLocation && !location) {
      setPending(choice);
      return;
    }
    apply(choice);
  }

  async function handleShareLocation() {
    const result = await requestLocation();
    if (!result.location) return;
    if (pending) apply(pending);
    setPending(null);
  }

  const distanceLabel = DISTANCE_OPTIONS.find((o) => o.value === distance)!.label;
  const selected = opportunities.find((o) => o.id === selectedId);

  if (error) return <p className="explore-message">{String(error)}</p>;
  if (isLoading) return <p className="explore-message">Loading opportunities…</p>;

  if (selected) {
    return (
      <div className="explore-detail">
        <OpportunityDetail
          opportunity={selected}
          userLocation={location}
          onBack={() => setSelectedId(null)}
        />
      </div>
    );
  }

  return (
    <main className="explore-page">
      <header className="explore-header">
        <h1 className="explore-title">Opportunities For You</h1>
      </header>

      <div className="saved-toolbar">
        <FilterDropdown
          label={distanceLabel}
          options={DISTANCE_OPTIONS}
          value={distance}
          onChange={(value) => choose({ kind: "distance", value })}
        />
        <FilterDropdown
          label={sortBy === "closest" ? "Closest distance" : "Sort by"}
          options={SORT_OPTIONS}
          value={sortBy}
          onChange={(value) => choose({ kind: "sort", value })}
        />
      </div>

      {opportunities.length === 0 ? (
        <p className="explore-message">No opportunities to show yet.</p>
      ) : visible.length === 0 ? (
        <div className="saved-empty">
          <h2>Nothing within {distance} mi</h2>
          <button type="button" className="saved-clear" onClick={() => setDistance("any")}>
            Show any distance
          </button>
        </div>
      ) : (
        <div className="explore-grid">
          {visible.map((o) => (
            <OpportunityCard
              key={o.id}
              opportunity={o}
              userLocation={location}
              onSelect={(id) => {
                setSelectedId(id);
                window.scrollTo(0, 0);
              }}
            />
          ))}
        </div>
      )}

      <LocationPrompt
        open={pending !== null}
        status={locationStatus}
        onShare={handleShareLocation}
        onClose={closeLocationPrompt}
      />
    </main>
  );
}
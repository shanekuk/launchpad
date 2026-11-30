import type { CSSProperties } from "react";
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react";
import type { Opportunity } from "../types";
import { getCauseStyle, splitAreas } from "../utils/causes";
import { distanceMiles, formatMiles, type LatLng } from "../lib/distance";
import SortControl, { type SortOption } from "./SortByDistanceDropDown";
import { CardPlaceholder, Thumbnail } from "./OpportunityCardPlaceholder";
import SaveButton from "./SaveButton";
import SearchBar from "./SearchBar";
import CategoryChips, { type CategoryFilter } from "./CategoryChips";

type Props = {
  opportunities: Opportunity[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  userLocation: LatLng | null;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  search: string;
  onSearchChange: (value: string) => void;
  category: CategoryFilter;
  onCategoryChange: (value: CategoryFilter) => void;
};

export default function Sidebar({
  opportunities,
  selectedId,
  onSelect,
  userLocation,
  sortBy,
  onSortChange,
  search,
  onSearchChange,
  category,
  onCategoryChange,
}: Props) {
  const selected = opportunities.find((o) => o.id === selectedId);
  const hasFilters = search.trim() !== "" || category !== "all";

  function clearFilters() {
    onSearchChange("");
    onCategoryChange("all");
  }

  return (
    <aside style={panelStyle}>
      {selected ? (
        <DetailPlaceholder
          opportunity={selected}
          userLocation={userLocation}
          onBack={() => onSelect(null)}
        />
      ) : (
        <>
          {/* heading + filters stay pinned while the list scrolls */}
          <div style={filterHeaderStyle}>
            <h2
              style={{
                margin: 0,
                padding: "0 20px",
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              {opportunities.length}{" "}
              {opportunities.length === 1 ? "opportunity" : "opportunities"} in
              Los Angeles
            </h2>
            {/* search box with Sort by beside it */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 20px 0",
              }}
            >
              <SearchBar value={search} onChange={onSearchChange} />
              <SortControl value={sortBy} onChange={onSortChange} />
            </div>
            <CategoryChips value={category} onChange={onCategoryChange} />
          </div>

          {opportunities.length === 0 && hasFilters ? (
            <div
              style={{
                padding: "40px 20px",
                textAlign: "center",
                fontSize: 14,
                color: "#64748b",
              }}
            >
              <p style={{ margin: 0 }}>No opportunities match your filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                style={{
                  font: "inherit",
                  marginTop: 12,
                  padding: "8px 16px",
                  border: "1px solid #e2e8f0",
                  borderRadius: 999,
                  background: "white",
                  color: "#0f172a",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            opportunities.map((o, i) => (
              <CardPlaceholder
                key={o.id}
                opportunity={o}
                userLocation={userLocation}
                onSelect={onSelect}
                isLast={i === opportunities.length - 1}
              />
            ))
          )}
        </>
      )}
    </aside>
  );
}

// the floating white panel over the map
const panelStyle: CSSProperties = {
  position: "absolute",
  top: 16,
  left: 16,
  bottom: 16,
  width: 380,
  background: "white",
  borderRadius: 24,
  boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
  overflowY: "auto", // long results scroll inside the panel
  zIndex: 1,
  fontFamily: "system-ui, sans-serif",
  color: "#0f172a",
};

// sticky top of the list: heading, search + Sort by, cause chips
const filterHeaderStyle: CSSProperties = {
  position: "sticky",
  top: 0,
  zIndex: 2,
  padding: "20px 0 8px",
  background: "white",
  borderBottom: "1px solid #e2e8f0",
};

// TEMP: replace with the Listings team's OpportunityDetail
function DetailPlaceholder({
  opportunity,
  userLocation,
  onBack,
}: {
  opportunity: Opportunity;
  userLocation: LatLng | null;
  onBack: () => void;
}) {
  const { color } = getCauseStyle(opportunity.areas_of_interest);

  return (
    <div style={{ padding: 20 }}>
      <button
        onClick={onBack}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          border: "none",
          background: "none",
          padding: 0,
          cursor: "pointer",
          fontSize: 14,
          color: "#334155",
          font: "inherit",
        }}
      >
        <ArrowLeft size={18} /> Back to results
      </button>

      <div style={{ marginTop: 16 }}>
        <Thumbnail
          areas={opportunity.areas_of_interest}
          width="100%"
          height={160}
        />
      </div>

      <h2 style={{ margin: "16px 0 10px", fontSize: 22, lineHeight: 1.25 }}>
        {opportunity.organization}
      </h2>

      {/* all areas as tinted chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {splitAreas(opportunity.areas_of_interest).map((area) => (
          <span
            key={area}
            style={{
              background: color + "1A", // the cause colour at ~10% opacity
              color,
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            {area}
          </span>
        ))}
      </div>

      <p
        style={{
          marginTop: 16,
          fontSize: 15,
          lineHeight: 1.6,
          color: "#334155",
        }}
      >
        {opportunity.description}
      </p>

      {/* distance from the user – only when they shared their location */}
      {userLocation && (
        <p
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            margin: "0 0 16px",
            fontSize: 14,
            color: "#64748b",
          }}
        >
          <MapPin size={16} />
          {formatMiles(distanceMiles(userLocation, opportunity))} away
        </p>
      )}

<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 8 }}>        <a
          href={opportunity.link}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "10px 18px",
            height: 40,
            boxSizing: "border-box",
            borderRadius: 999,
            background: "#0f172a",
            color: "white",
            textDecoration: "none",
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Visit website <ExternalLink size={16} />
        </a>
        <SaveButton opportunityId={opportunity.id} variant="full" />
      </div>
    </div>
  );
}

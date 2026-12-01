import type { CSSProperties } from "react";
import type { Opportunity } from "../types";
import type { LatLng } from "../lib/distance";
import SortControl, { type SortOption } from "./SortByDistanceDropDown";
import OpportunityCard from "./OpportunityCard";
import OpportunityDetail from "./OpportunityDetail";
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
        <OpportunityDetail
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
            <div style={{ display: "grid", gap: 16, padding: "12px 20px 20px" }}>
              {opportunities.map((o) => (
                <OpportunityCard
                  key={o.id}
                  opportunity={o}
                  userLocation={userLocation}
                  onSelect={onSelect}
                />
              ))}
            </div>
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

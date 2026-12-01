import type { CSSProperties } from "react";
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react";
import type { Opportunity } from "../types";
import { getCauseStyle, splitAreas } from "../utils/causes";
import { distanceMiles, formatMiles, type LatLng } from "../lib/distance";
import SortControl, { type SortOption } from "./SortByDistanceDropDown";
import OpportunityCard from "./OpportunityCard";
import OpportunityDetail from "./OpportunityDetail";

import SaveButton from "./SaveButton";

type Props = {
  opportunities: Opportunity[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  userLocation: LatLng | null;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
};

export default function Sidebar({
  opportunities,
  selectedId,
  onSelect,
  userLocation,
  sortBy,
  onSortChange,
}: Props) {
  const selected = opportunities.find((o) => o.id === selectedId);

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
          <h2
            style={{
              margin: 0,
              padding: "20px 20px 4px",
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            {opportunities.length} opportunities in Los Angeles
          </h2>
          {/* Sort by dropdown, under the heading */}
          <div style={{ padding: "8px 20px 4px" }}>
            <SortControl value={sortBy} onChange={onSortChange} />
          </div>
          <div style={{ display: "grid", gap: 16, padding: "4px 20px 20px" }}>
            {opportunities.map((o) => (
              <OpportunityCard
                key={o.id}
                opportunity={o}
                userLocation={userLocation}
                onSelect={onSelect}
              />
            ))}
          </div>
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


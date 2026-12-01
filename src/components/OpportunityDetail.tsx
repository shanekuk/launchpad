import "./OpportunityDetail.css";
import type {Opportunity} from "../types";
import {BookmarkIcon} from "lucide-react";

import { formatWhen, STATUS_LABELS, type OpportunityExtras } from "./OpportunityCard";
import { getCauseStyle, splitAreas } from "../utils/causes";
import { distanceMiles, formatMiles, type LatLng } from "../lib/distance";
import { ArrowUpRight, ChevronLeft, Clock, MapPin, User } from "lucide-react";
import SaveButton from "./SaveButton";


type Props= {
opportunity: Opportunity & OpportunityExtras;
onBack: () => void;
userLocation?: LatLng|null;
}

export default function OpportunityDetail( { opportunity, onBack, userLocation }: Props) {
  const {color, Icon} = getCauseStyle(opportunity.areas_of_interest);
  const areas = splitAreas(opportunity.areas_of_interest);

  const title = opportunity.title ?? opportunity.organization;
  const showOrganization = Boolean(opportunity.title);
  const when = opportunity.starts_at ? formatWhen(opportunity.starts_at) : null;
  const distance = userLocation ? formatMiles(distanceMiles(userLocation, opportunity)) : null;
  const { status, attendee_count: attendees } = opportunity;

  return (
    <div className="opportunity-detail">
      
      <div className="detail-actions">
  <button className="back-button" onClick={onBack}>  <ChevronLeft size={22} strokeWidth={1.75} /> Back</button>
</div>
   <div className="detail-image">
        {opportunity.image_url ? (
          <img src={opportunity.image_url} alt="" />
        ) : (
          <div className="detail-image-fallback" style={{ background: color }}>
            <Icon size={64} color="white" strokeWidth={2} />
          </div>
        )}
      </div>
<div className="detail-tags">
 {areas.map((area) => (
  <span
    key={area}
    className="detail-tag"
    style={{ background: color, color: "#FFF" }}
  >
    {area}
  </span>
))}
</div>   
 <div className="detail-heading">
        <h2 className="detail-title">{title}</h2>
        <SaveButton opportunityId={opportunity.id} />
      </div>

      {showOrganization && (
        <p className="detail-organization">By {opportunity.organization}</p>
      )}

 {(when || status || distance || attendees !== undefined) && (
        <div className="detail-meta">
          {when && (
            <span className="detail-meta-item">
              <Clock size={14} /> {when}
            </span>
          )}
          {status && <span className="detail-status">{STATUS_LABELS[status]}</span>}
          {distance && (
            <span className="detail-meta-item">
              <MapPin size={14} /> {distance} away
            </span>
          )}
        </div>
      )}
      
            <p className="detail-description">{opportunity.description}</p>

      <div className="signup-box">
        <div className="signup-header">
          <span className="signup-label">Sign Up</span>
             {attendees !== undefined && (
      <span className="signup-going">
        <strong>{attendees}</strong> going
      </span>
    )}

        </div>
        <a
          className="signup-button"
          href={opportunity.link}
          target="_blank"
          rel="noopener noreferrer"
        >
          Register Now <ArrowUpRight size={22} strokeWidth={1.75} />
        </a>
      </div>
    </div>
  );
}

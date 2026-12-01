import "./OpportunityDetail.css";
import type {Opportunity} from "../types";
import {getCauseStyle, splitAreas} from "../utils/causes";
import {BookmarkIcon} from "lucide-react";
import {ChevronLeft} from "lucide-react";

import { ArrowUpRight } from "lucide-react";

type Props= {
opportunity: Opportunity;
onBack: () => void;
}
export default function OpportunityDetail( { opportunity, onBack }: Props) {
  const {color} = getCauseStyle(opportunity.areas_of_interest);
  const areas = splitAreas(opportunity.areas_of_interest);
  return (
    

    <div className="opportunity-detail">
      
      <div className="detail-actions">
  <button className="back-button" onClick={onBack}>  <ChevronLeft size={22} strokeWidth={1.75} /> Back</button>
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
        <h2 className="detail-description">{opportunity.description}</h2>
        <button className="bookmark-button" aria-label="Save opportunity">
  <BookmarkIcon size={22} strokeWidth={1.75} />
</button>
      </div>

      <p className="detail-organization">{opportunity.organization}</p>

      <div className="signup-box">
        <div className="signup-header">
          <span className="signup-label">Sign Up</span>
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
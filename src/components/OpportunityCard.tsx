import { Clock, MapPin, User } from "lucide-react";
import './OpportunityCard.css';
import SaveButton from "./SaveButton";
import type { Opportunity } from "../types";
import { getCauseStyle, splitAreas } from "../utils/causes";
import { distanceMiles, formatMiles, type LatLng } from "../lib/distance";

export type OpportunityStatus = "open" | "closed" | "waitlist";

export type OpportunityExtras = {
    title?: string;
    image_url?: string;
    starts_at?: string;
    status?: OpportunityStatus;
    attendee_count?: number;
};

type Props = {
    opportunity: Opportunity & OpportunityExtras;
    userLocation: LatLng | null;
    onSelect?: (id: string) => void;
};

export const STATUS_LABELS: Record<OpportunityStatus, string> = {
    open: "Open",
    closed: "Closed",
    waitlist: "Waitlist",
};


export default function OpportunityCard({ opportunity, userLocation, onSelect }: Props) {
    const { color, Icon } = getCauseStyle(opportunity.areas_of_interest);
    const cause = splitAreas(opportunity.areas_of_interest)[0];

    const title = opportunity.title ?? opportunity.organization;
    const showOrganization = Boolean(opportunity.title);

    const when = opportunity.starts_at ? formatWhen(opportunity.starts_at) : null;
    const distance = userLocation ? formatMiles(distanceMiles(userLocation, opportunity)) : null;
    const { status, attendee_count: attendees } = opportunity;
    const hasFooter = Boolean(status || distance || attendees !== undefined);

    const clickProps = onSelect ? 
        {
            role: "button",
            tabIndex: 0,
            onClick: () => onSelect(opportunity.id),
            onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(opportunity.id);
                }
            },
        } 
        : {};
    
        return (
            <article className={onSelect ? "opp-card clickable" : "opp-card"} {...clickProps}>
                <div className={opportunity.image_url ? "opp-card-media" : "opp-card-media no-photo"}>
                    <div className="opp-card-image">
                        {opportunity.image_url ? (
                            <img src={opportunity.image_url} alt="" />
                        ) : (
                            <div className="opp-card-image-fallback" style={{ background: color }}> 
                                <Icon size={56} color="white" strokeWidth={2}/>
                            </div>
                        )}
                    </div>

                    {cause && (
                        <span 
                            className="opp-card-cause" 
                            style={opportunity.image_url ? { background: color } : { background: "white", color }}
                        >
                            <Icon size={13} strokeWidth={2.25} />
                            {cause}
                        </span>
                    )}
                    <div className="opp-card-save">
                        <SaveButton opportunityId={opportunity.id} />
                    </div>
                </div>

                <div className="opp-card-body">
                    <div className="opp-card-text">
                        <h3 className="opp-card-title" title={title}>
                            {title}
                        </h3>

                        {showOrganization && <p className="opp-card-org">By {opportunity.organization}</p>}
                        {when && (
                            <p className="opp-card-when">
                                <Clock size={12} />
                                {when}
                            </p>
                        )}
                    </div>

                    {hasFooter && (
                        <div className="opp-card-footer">
                            {status && <span className="opp-card-status">{STATUS_LABELS[status]}</span>}
                            {distance && (
                                <span className="opp-card-meta">
                                    <MapPin size={13} />
                                    {distance}
                                </span>
                            )}
                            {attendees !== undefined && (
                                <span className="opp-card-meta">
                                    <User size={13} />
                                    {attendees}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </article>
        );
}

export function formatWhen(iso: string) {
    const d = new Date(iso);

    if (Number.isNaN(d.getTime())) return null;

    const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
    const month = d.toLocaleDateString("en-US", { month: "short" });
    const hours = d.getHours() % 12 || 12;
    const minutes = d.getMinutes();
    const ampm = d.getHours() < 12 ? "AM" : "PM";
    const time = minutes ? `${hours}:${String(minutes).padStart(2, "0")}${ampm}` : `${hours}${ampm}`;

    return `${weekday} ${month === "May" ? month : `${month}.`} ${d.getDate()}, ${time}`;
}
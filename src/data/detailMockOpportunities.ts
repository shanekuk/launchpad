import type { Opportunity } from "../types";
import type { OpportunityExtras } from "../components/OpportunityCard";

// TEMP: fake data for building the card. titles, dates, status and
// attendee counts are made up; photos are random placeholders (picsum.photos).
export const detailMockOpportunities: (Opportunity & OpportunityExtras)[] = [
  {
    id: "1",
    organization: "Los Angeles Regional Food Bank",
    description: "Sort, pack, and prepare food",
    link: "https://www.lafoodbank.org",
    areas_of_interest: "Food Security, Hunger Relief",
    lat: 34.0094,
    lng: -118.237,
    title: "Weekend Food Sorting Shift",
    image_url: "https://picsum.photos/seed/foodbank/640/440",
    starts_at: "2026-12-05T09:00:00",
    status: "open",
    attendee_count: 46,
  },
  {
    id: "2",
    organization: "Heal the Bay",
    description: "Collect litter",
    link: "https://healthebay.org",
    areas_of_interest: "Environment, Outdoors",
    lat: 34.0092,
    lng: -118.4976,
    title: "Santa Monica Beach Cleanup",
    image_url: "https://picsum.photos/seed/beach/640/440",
    starts_at: "2026-12-06T10:30:00",
    status: "waitlist",
    attendee_count: 120,
  },
  {
    id: "3",
    organization: "826LA",
    description: "Help kids with writing and homework",
    link: "https://www.826la.org",
    areas_of_interest: "Education, Youth",
    lat: 34.0779,
    lng: -118.2606,
    title: "After-School Writing Tutor",
    image_url: "https://picsum.photos/seed/tutor/640/440",
    starts_at: "2026-12-08T15:30:00",
    status: "closed",
    attendee_count: 18,
  },
  {
    // a very long title, to check the "…" cut-off
    id: "4",
    organization: "Eastside Animal Rescue Collective",
    description: "Walk dogs and socialize cats at the shelter",
    link: "https://example.org/animal-rescue",
    areas_of_interest: "Animal Welfare, Community",
    lat: 34.0522,
    lng: -118.2037,
    title: "Shelter Dog Walking and Cat Socialization Morning",
    image_url: "https://picsum.photos/seed/shelter/640/440",
    starts_at: "2026-12-12T08:00:00",
    status: "open",
    attendee_count: 9,
  },
  {
    // no photo / title / date / status: shows the fallback card
    id: "5",
    organization: "Downtown Homeless Outreach",
    description: "Hand out hygiene kits and warm meals",
    link: "https://example.org/outreach",
    areas_of_interest: "Homelessness, Community",
    lat: 34.0442,
    lng: -118.2468,
  },
];
import {
  Sprout,
  HandPlatter,
  BookOpen,
  Users,
  PawPrint,
  HeartHandshake,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type CauseStyle = { color: string; Icon: LucideIcon };

export type CategoryId = "nature" | "food-shelter" | "education" | "community" | "animals";

export type Category = CauseStyle & {
  id: CategoryId;
  label: string;
  keywords: string[]; // lowercase; an area matches if it contains any of them
};

// The cause chips on the Map, in display order. Pins and card thumbnails use the same colours.
export const CATEGORIES: Category[] = [
  {
    id: "nature",
    label: "Nature",
    color: "#3f7d2c",
    Icon: Sprout,
    keywords: ["environment", "sustainab", "conservation", "habitat", "pollution", "cleanup", "nature", "garden"],
  },
  {
    id: "food-shelter",
    label: "Food & Shelter",
    color: "#d9692e",
    Icon: HandPlatter,
    keywords: ["food", "hunger", "nutrition", "meal", "homeless", "housing", "poverty"],
  },
  {
    id: "education",
    label: "Education",
    color: "#7a3fc0",
    Icon: BookOpen,
    keywords: ["education", "literacy", "tutor", "mentor", "youth", "school", "career", "writing"],
  },
  {
    id: "community",
    label: "Community",
    color: "#2a9a8f",
    Icon: Users,
    keywords: ["community support", "outreach", "public service", "volunteer", "nonprofit", "donation"],
  },
  {
    id: "animals",
    label: "Animals",
    color: "#c0457a",
    Icon: PawPrint,
    keywords: ["animal", "pet", "wildlife"],
  },
];

const DEFAULT_CAUSE: CauseStyle = { color: "#64748b", Icon: HeartHandshake };

// "Education, Youth, Literacy" → ["Education", "Youth", "Literacy"]
export function splitAreas(areas: string): string[] {
  return areas
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function areaMatches(area: string, category: Category) {
  const lower = area.toLowerCase();
  return category.keywords.some((k) => lower.includes(k));
}

// style based on the FIRST listed area
export function getCauseStyle(areas: string): CauseStyle {
  const first = splitAreas(areas)[0] ?? "";
  return CATEGORIES.find((c) => areaMatches(first, c)) ?? DEFAULT_CAUSE;
}

// true if ANY listed area falls under the category
export function inCategory(areas: string, id: CategoryId): boolean {
  const category = CATEGORIES.find((c) => c.id === id);
  return !!category && splitAreas(areas).some((area) => areaMatches(area, category));
}

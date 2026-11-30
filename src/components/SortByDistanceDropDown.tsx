import FilterDropdown from "./FilterDropdown";

export type SortOption = "default" | "closest";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "closest", label: "Closest distance" },
];

type Props = {
  value: SortOption;
  onChange: (value: SortOption) => void;
};

// "Sort by ↓" text button for the sidebar list, beside the search box.
// It's controlled: if onChange doesn't update `value` (e.g. the location popup
// opens instead), the dropdown stays on the old option.
export default function SortByDistanceDropDown({ value, onChange }: Props) {
  return (
    <FilterDropdown
      variant="text"
      label={value === "closest" ? "Closest" : "Sort by"}
      options={SORT_OPTIONS}
      value={value}
      onChange={onChange}
    />
  );
}

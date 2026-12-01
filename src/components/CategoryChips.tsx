import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { CATEGORIES, type CategoryId } from '../utils/causes';

export type CategoryFilter = 'all' | CategoryId;

const ALL_COLOR = '#1f3a93';

type Props = {
  value: CategoryFilter;
  onChange: (value: CategoryFilter) => void;
};

export default function CategoryChips({ value, onChange }: Props) {
  return (
    <div role="group" aria-label="Filter by cause" style={rowStyle}>
      <Chip
        label="All"
        color={ALL_COLOR}
        filled={value === 'all'}
        pressed={value === 'all'}
        onClick={() => onChange('all')}
      />
      {CATEGORIES.map((c) => (
        <Chip
          key={c.id}
          label={c.label}
          color={c.color}
          Icon={c.Icon}
          filled={value === 'all' || value === c.id}
          pressed={value === c.id}
          onClick={() => onChange(value === c.id ? 'all' : c.id)}
        />
      ))}
    </div>
  );
}

function Chip({
  label,
  color,
  Icon,
  filled,
  pressed,
  onClick,
}: {
  label: string;
  color: string;
  Icon?: LucideIcon;
  filled: boolean;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      style={{
        font: 'inherit',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        flexShrink: 0,
        height: 28,
        padding: '0 12px',
        border: 'none',
        borderRadius: 999,
        background: filled ? color : color + '1F',
        color: filled ? 'white' : color,
        fontSize: 13,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        transition: 'background 0.15s, color 0.15s',
      }}
    >
      {Icon && <Icon size={14} strokeWidth={2.25} />}
      {label}
    </button>
  );
}

const rowStyle: CSSProperties = {
  display: 'flex',
  gap: 6,
  padding: '10px 20px 4px',
  overflowX: 'auto',
  scrollbarWidth: 'none',
};

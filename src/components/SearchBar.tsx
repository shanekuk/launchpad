import { Search, X } from 'lucide-react';

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search events near you',
}: Props) {
  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
      <Search
        size={16}
        color="#64748b"
        aria-hidden
        style={{
          position: 'absolute',
          left: 14,
          top: '50%',
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
        }}
      />
      <input
        type="text"
        role="searchbox"
        aria-label="Search opportunities"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onChange('');
        }}
        style={{
          font: 'inherit',
          width: '100%',
          height: 40,
          boxSizing: 'border-box',
          padding: value ? '0 36px 0 38px' : '0 14px 0 38px',
          border: 'none',
          borderRadius: 999,
          background: '#f1f1f1',
          color: '#0f172a',
          fontSize: 14,
        }}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          style={{
            position: 'absolute',
            right: 8,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            padding: 4,
            border: 'none',
            borderRadius: 999,
            background: 'none',
            color: '#64748b',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

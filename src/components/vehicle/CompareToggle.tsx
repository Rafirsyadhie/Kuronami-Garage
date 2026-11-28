import { Check, Plus } from 'lucide-react';
import { COMPARE_LIMIT, useCompare } from '../../lib/compare';
import type { Vehicle } from '../../types';

interface CompareToggleProps {
  vehicle: Vehicle;
  variant?: 'compact' | 'full';
  className?: string;
}

/** Adds or removes a vehicle from the comparison (max three). */
export function CompareToggle({ vehicle, variant = 'compact', className = '' }: CompareToggleProps) {
  const { isSelected, isFull, toggle } = useCompare();
  const selected = isSelected(vehicle.slug);
  const blocked = !selected && isFull;
  const label = selected ? 'In comparison' : blocked ? `Comparison full (${COMPARE_LIMIT})` : 'Compare';

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={() => toggle(vehicle.slug)}
        aria-pressed={selected}
        disabled={blocked}
        className={`btn w-full ${selected ? 'btn-primary' : 'btn-ghost'} ${className}`}
      >
        {selected ? <Check aria-hidden size={16} /> : <Plus aria-hidden size={16} />}
        {selected ? 'Added to comparison' : blocked ? 'Comparison is full' : 'Add to comparison'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(vehicle.slug)}
      aria-pressed={selected}
      disabled={blocked}
      aria-label={`${selected ? 'Remove' : 'Add'} ${vehicle.fullName} ${selected ? 'from' : 'to'} comparison`}
      title={blocked ? `You can compare up to ${COMPARE_LIMIT} vehicles` : undefined}
      className={`relative z-10 inline-flex min-h-11 items-center gap-1.5 px-1 t-label transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${
        selected ? 'text-vermilion-deep' : 'text-ink-soft hover:text-ink'
      } ${className}`}
    >
      <span
        aria-hidden
        className={`grid size-4 place-items-center border transition-colors duration-150 ${
          selected ? 'border-vermilion-deep bg-vermilion-deep text-white' : 'border-ink-soft'
        }`}
      >
        {selected && <Check size={11} strokeWidth={3} />}
      </span>
      {label}
    </button>
  );
}

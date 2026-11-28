import { Link } from 'react-router';
import { Seal } from '../ui/Seal';

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" viewTransition className="group inline-flex items-center gap-3" aria-label="Kuronami Garage, home">
      <Seal size={compact ? 30 : 34} label={false} />
      <span className="flex flex-col leading-none">
        <span className="text-[1.0625rem] font-[820] uppercase tracking-[0.02em] [font-stretch:125%] sm:text-[1.1875rem]">
          Kuronami
        </span>
        <span className="t-label mt-1 text-[0.625rem] tracking-[0.42em] text-meta">Garage</span>
      </span>
    </Link>
  );
}

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getImage } from '../../lib/data';
import { Credit } from '../ui/Photo';

export interface LightboxHandle {
  open: (index: number) => void;
}

/** Full-screen image viewer built on a native modal <dialog>. */
export const Lightbox = forwardRef<LightboxHandle, { ids: string[]; title: string }>(function Lightbox({ ids, title }, ref) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);

  useImperativeHandle(ref, () => ({
    open: (i: number) => {
      setIndex(i);
      dialogRef.current?.showModal();
    },
  }));

  const go = (delta: number) => setIndex((i) => (i + delta + ids.length) % ids.length);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    d.addEventListener('keydown', onKey);
    return () => d.removeEventListener('keydown', onKey);
  });

  const img = getImage(ids[index]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${title} photographs`}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-ink/95 p-0 text-paper backdrop:bg-ink/60"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close();
      }}
    >
      {img && (
        <div className="flex h-full flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">
            <p className="t-label t-num text-paper/80">
              {index + 1} / {ids.length}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="grid size-11 place-items-center text-paper hover:text-white"
              aria-label="Close photographs"
            >
              <X aria-hidden size={24} />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
            <img
              key={img.id}
              src={`/images/photos/${img.id}-${img.widths[img.widths.length - 1]}.webp`}
              alt={img.alt}
              className="max-h-full max-w-full object-contain anim-rise"
            />
            {ids.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center bg-ink/70 text-paper hover:bg-ink sm:left-4"
                  aria-label="Previous photograph"
                >
                  <ChevronLeft aria-hidden size={26} />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center bg-ink/70 text-paper hover:bg-ink sm:right-4"
                  aria-label="Next photograph"
                >
                  <ChevronRight aria-hidden size={26} />
                </button>
              </>
            )}
          </div>
          <div className="shrink-0 px-4 py-4 text-sm text-paper/80 sm:px-6">
            <p className="text-paper">{img.caption}</p>
            <Credit id={img.id} className="mt-1 block text-xs [&_a]:decoration-paper/40" />
          </div>
        </div>
      )}
    </dialog>
  );
});

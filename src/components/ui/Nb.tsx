import { Fragment } from 'react';

// Short hyphenated tokens such as GT-R, V-Spec, RX-7 or GR-DAT.
const TOKEN = /([A-Za-z0-9]{1,7}-[A-Za-z0-9]{1,7})/g;

/** Renders text so model names never break at their hyphen. */
export function Nb({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

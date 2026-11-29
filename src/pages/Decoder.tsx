import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Search } from 'lucide-react';
import { useDocumentMeta } from '../lib/meta';
import { codes, decode, kindLabel } from '../lib/decoder';
import { archiveNo, displayName, getBrand } from '../lib/data';
import { SectionHead } from '../components/ui/SectionHead';
import { Photo } from '../components/ui/Photo';
import { Nb } from '../components/ui/Nb';

export default function Decoder() {
  const [params, setParams] = useSearchParams();
  const query = params.get('code') ?? '';
  const [draft, setDraft] = useState(query);
  const result = useMemo(() => (query ? decode(query) : null), [query]);
  const resultRef = useRef<HTMLHeadingElement>(null);

  useDocumentMeta({
    title: result?.entry ? `${result.code} decoded` : 'Chassis code decoder',
    description: 'Type a Japanese chassis code such as BNR32, JZA80 or FD3S and see what every letter and number means.',
  });

  useEffect(() => setDraft(query), [query]);
  useEffect(() => {
    if (query) resultRef.current?.focus({ preventScroll: true });
  }, [query]);

  const show = (code: string) => setParams(code ? { code } : {}, { preventScrollReset: true });

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead as="h1" kicker="Decoder" title="Chassis code decoder" meta={`${codes.length} codes on file`} />

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">
            Japanese makers give every model a chassis code, and the letters usually mean something: the engine, the
            drivetrain, the model line, the generation. Type one to take it apart.
          </p>

          <form
            role="search"
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              show(draft.trim());
            }}
          >
            <label htmlFor="code-input" className="sr-only">
              Chassis code
            </label>
            <div className="relative flex-1">
              <Search aria-hidden size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-meta" />
              <input
                id="code-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="e.g. BNR32 or E-JZA80"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="field t-code h-12 w-full pl-11 text-lg uppercase placeholder:font-sans placeholder:text-base placeholder:normal-case placeholder:not-italic"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Decode
            </button>
          </form>

          <div className="mt-5">
            <p className="t-label text-meta">Try one from the archive</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {codes.map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => show(c)}
                    aria-pressed={result?.code === c}
                    className={`t-code min-h-9 border px-2.5 text-sm transition-colors ${
                      result?.code === c ? 'border-ink bg-ink text-paper' : 'border-line-strong bg-white hover:border-ink'
                    }`}
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="border-t border-ink pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <h2 className="t-label text-ink">How the codes work</h2>
          <ul className="mt-3 space-y-3 text-[0.9375rem] leading-relaxed text-ink-soft">
            <li>
              <strong className="font-[640] text-ink">Nissan</strong> stacks letters in front of the model:{' '}
              <span className="t-code text-vermilion-deep">BNR32</span> is the RB26 engine (B), four-wheel drive (N), a
              Skyline (R), generation 32.
            </li>
            <li>
              <strong className="font-[640] text-ink">Toyota</strong> leads with the engine family and the model series:{' '}
              <span className="t-code text-vermilion-deep">JZA80</span> is a JZ engine in an A-series (Supra) body, generation 80.
            </li>
            <li>
              <strong className="font-[640] text-ink">Honda</strong> pairs a model code with a version number:{' '}
              <span className="t-code text-vermilion-deep">EK9</span> is the sixth-generation Civic in Type R form.
            </li>
            <li>
              Prefixes such as <span className="t-code">E-</span>, <span className="t-code">GF-</span> or{' '}
              <span className="t-code">CBA-</span> are Japanese emissions-regulation tags, not part of the model code.
            </li>
          </ul>
        </aside>
      </div>

      {result && (
        <section aria-labelledby="decoded-title" className="mt-section">
          {result.entry ? (
            <div className="anim-rise" style={{ ['--d' as string]: '0ms' }}>
              <div className="border-t-2 border-ink pt-4">
                <h2 id="decoded-title" ref={resultRef} tabIndex={-1} className="t-label text-meta outline-none">
                  {result.prefix ? `${result.prefix}-${result.code}` : result.code} decoded
                </h2>
              </div>

              <ol className="mt-8 flex flex-wrap items-end gap-2 sm:gap-3" aria-label={`Parts of ${result.code}`}>
                {result.prefix && (
                  <li className="flex flex-col items-center">
                    <span className="t-code border-b-4 border-line-strong px-1 text-[clamp(2.75rem,8vw,6rem)] leading-none text-meta">
                      {result.prefix}-
                    </span>
                    <span className="t-label mt-2 text-meta">Prefix</span>
                  </li>
                )}
                {result.entry.segments.map((s, i) => (
                  <li key={i} className="flex flex-col items-center">
                    <span
                      className={`t-code border-b-4 px-1 text-[clamp(2.75rem,8vw,6rem)] leading-none ${
                        s.kind === 'engine' ? 'border-vermilion text-vermilion-deep' : 'border-ink text-ink'
                      }`}
                    >
                      {s.text}
                    </span>
                    <span className="t-label t-num mt-2 text-meta">{String(i + 1).padStart(2, '0')}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-10 grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                <dl className="divide-y divide-line border-y border-line">
                  {result.prefix && (
                    <div className="grid grid-cols-[3rem_1fr] gap-x-4 py-4 sm:grid-cols-[3rem_9rem_1fr]">
                      <dt className="t-code pt-0.5 text-lg text-meta">{result.prefix}-</dt>
                      <dd className="t-label pt-1.5 text-meta sm:col-auto">Prefix</dd>
                      <dd className="col-start-2 mt-1 leading-relaxed text-ink-soft sm:col-start-3 sm:mt-0">
                        Japanese emissions-regulation tag from the registration papers; it is not part of the model code.
                      </dd>
                    </div>
                  )}
                  {result.entry.segments.map((s, i) => (
                    <div key={i} className="grid grid-cols-[3rem_1fr] gap-x-4 py-4 sm:grid-cols-[3rem_9rem_1fr]">
                      <dt className={`t-code pt-0.5 text-lg ${s.kind === 'engine' ? 'text-vermilion-deep' : 'text-ink'}`}>
                        <span className="sr-only">Part {i + 1}: </span>
                        {s.text}
                      </dt>
                      <dd className="t-label pt-1.5 text-meta">{kindLabel[s.kind]}</dd>
                      <dd className="col-start-2 mt-1 leading-relaxed sm:col-start-3 sm:mt-0">{s.meaning}</dd>
                    </div>
                  ))}
                </dl>
                {result.entry.note && <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-soft">{result.entry.note}</p>}
                </div>

                {result.vehicle && (
                  <Link
                    to={`/inventory/${result.vehicle.slug}`}
                    viewTransition
                    className="group block self-start border border-line bg-white transition-colors hover:border-ink lg:col-span-5"
                  >
                    <span className="block aspect-[16/10] overflow-hidden bg-paper-deep">
                      <Photo id={result.vehicle.image} sizes="(min-width: 1024px) 38vw, 100vw" alt="" className="zoom-media size-full" />
                    </span>
                    <span className="flex items-end justify-between gap-4 p-5">
                      <span>
                        <span className="t-label block text-meta">
                          {archiveNo(result.vehicle)} · {getBrand(result.vehicle.brand).name} ·{' '}
                          <span className="t-num">{result.vehicle.year}</span>
                        </span>
                        <span className="mt-1 block text-xl font-[680] leading-tight [font-stretch:104%] group-hover:text-vermilion-deep">
                          <Nb text={displayName(result.vehicle)} />
                        </span>
                        <span className="mt-1 block text-sm text-meta">{result.vehicle.generation}</span>
                      </span>
                      <ArrowRight aria-hidden size={18} className="shrink-0 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-line-strong bg-white px-6 py-10 sm:px-10">
              <h2 id="decoded-title" ref={resultRef} tabIndex={-1} className="t-display text-[1.75rem] outline-none">
                <span className="t-code text-vermilion-deep">{result.code || query}</span> is not in the archive yet.
              </h2>
              <p className="mt-3 max-w-xl text-ink-soft">
                The decoder only explains codes it has on file, so nothing here is guessed.
                {result.suggestions.length > 0 ? ' Did you mean one of these?' : ' Pick one of the codes above to see how it works.'}
              </p>
              {result.suggestions.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {result.suggestions.map((c) => (
                    <li key={c}>
                      <button type="button" onClick={() => show(c)} className="btn btn-ghost t-code text-base normal-case">
                        {c}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

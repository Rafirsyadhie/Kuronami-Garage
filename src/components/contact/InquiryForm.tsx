import { useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { activeBrands, displayName, getBrand, getVehicle, vehiclesByBrand } from '../../lib/data';
import { Photo } from '../ui/Photo';

type FieldName = 'name' | 'email' | 'vehicle' | 'message';
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;

const GENERAL = 'general';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validate(values: Values): Errors {
  const e: Errors = {};
  // Messages are kept to one line so showing them never shifts the form.
  if (!values.name.trim()) e.name = 'Enter your full name.';
  else if (values.name.trim().length < 2) e.name = 'Use at least 2 characters.';
  if (!values.email.trim()) e.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(values.email.trim())) e.email = 'Use the format name@example.com.';
  if (!values.vehicle) e.vehicle = 'Choose a vehicle, or “General inquiry”.';
  if (!values.message.trim()) e.message = 'Tell us briefly what you are looking for.';
  else if (values.message.trim().length < 20) e.message = `Add more detail: at least 20 characters (${values.message.trim().length} so far).`;
  return e;
}

const labels: Record<FieldName, string> = {
  name: 'Full name',
  email: 'Email',
  vehicle: 'Interested vehicle',
  message: 'Message',
};

export function InquiryForm({ initialVehicle }: { initialVehicle?: string }) {
  const uid = useId();
  const id = (f: FieldName) => `${uid}-${f}`;
  const [values, setValues] = useState<Values>({
    name: '',
    email: '',
    vehicle: initialVehicle && getVehicle(initialVehicle) ? initialVehicle : '',
    message: '',
  });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<'editing' | 'checking' | 'done'>('editing');
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const errors = validate(values);
  const visibleError = (f: FieldName) => ((touched[f] || submitted) && errors[f]) || undefined;
  const errorList = (Object.keys(labels) as FieldName[]).filter((f) => errors[f]);

  const set = (f: FieldName, v: string) => setValues((cur) => ({ ...cur, [f]: v }));
  const blur = (f: FieldName) => setTouched((cur) => ({ ...cur, [f]: true }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (errorList.length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    // No backend: simulate a short local check, then show an honest summary.
    setStatus('checking');
    window.setTimeout(() => {
      setStatus('done');
      requestAnimationFrame(() => doneRef.current?.focus());
    }, 500);
  };

  const reset = (keepVehicle: boolean) => {
    setValues({ name: '', email: '', vehicle: keepVehicle ? values.vehicle : '', message: '' });
    setTouched({});
    setSubmitted(false);
    setStatus('editing');
  };

  const selected = values.vehicle && values.vehicle !== GENERAL ? getVehicle(values.vehicle) : undefined;

  if (status === 'done') {
    return (
      <div ref={doneRef} tabIndex={-1} className="border border-ink bg-white p-6 outline-none sm:p-8" role="status">
        <p className="flex items-center gap-2.5 text-ink">
          <CheckCircle2 aria-hidden size={22} className="text-vermilion-deep" />
          <span className="t-label">Inquiry prepared, not sent</span>
        </p>
        <h2 className="t-display mt-4 text-[1.875rem]">Thank you, {values.name.trim().split(' ')[0]}.</h2>
        <p className="mt-3 max-w-xl leading-relaxed text-ink-soft">
          Your details passed every check. Kuronami Garage is a portfolio demo with no backend, so nothing has been sent and
          nobody will contact you. This is what a real inquiry would have contained:
        </p>
        <dl className="mt-6 border-t border-line text-[0.9375rem]">
          {(
            [
              ['Name', values.name.trim()],
              ['Email', values.email.trim()],
              ['Vehicle', selected ? `${selected.fullName} (${selected.chassisCode}, ${selected.year})` : 'General inquiry'],
              ['Message', values.message.trim()],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="grid gap-1 border-b border-line py-3 sm:grid-cols-[8rem_1fr] sm:gap-4">
              <dt className="t-label pt-0.5 text-meta">{k}</dt>
              <dd className="whitespace-pre-line break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={() => setStatus('editing')} className="btn btn-ghost">
            Edit this inquiry
          </button>
          <button type="button" onClick={() => reset(false)} className="btn btn-ghost">
            Start a new inquiry
          </button>
          <Link to="/inventory" viewTransition className="btn btn-primary">
            Back to the inventory <ArrowRight aria-hidden size={16} className="arrow" />
          </Link>
        </div>
      </div>
    );
  }

  const fieldWrap = 'flex flex-col gap-1';
  // The slot is always rendered at a fixed height, so an error appearing on
  // blur cannot push the submit button away from a pending click.
  const errorText = (f: FieldName) => (
    <p id={`${id(f)}-error`} className="flex min-h-5 items-start gap-1.5 text-sm leading-5 text-vermilion-deep">
      {visibleError(f) && (
        <>
          <AlertCircle aria-hidden size={15} className="mt-0.5 shrink-0" />
          {visibleError(f)}
        </>
      )}
    </p>
  );
  const describedBy = (f: FieldName, extra?: string) => [visibleError(f) ? `${id(f)}-error` : '', extra ?? ''].filter(Boolean).join(' ') || undefined;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="border border-ink bg-white p-5 sm:p-8" aria-describedby={`${uid}-note`}>
      {submitted && errorList.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="mb-6 border border-vermilion-deep bg-paper p-4 outline-none">
          <p className="flex items-center gap-2 font-[620] text-vermilion-deep">
            <AlertCircle aria-hidden size={18} />
            {errorList.length === 1 ? 'One field needs attention' : `${errorList.length} fields need attention`}
          </p>
          <ul className="mt-2 space-y-1 text-sm">
            {errorList.map((f) => (
              <li key={f}>
                <a href={`#${id(f)}`} className="underline decoration-vermilion/40 underline-offset-4 hover:decoration-current">
                  {labels[f]}: {errors[f]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className={fieldWrap}>
          <label htmlFor={id('name')} className="t-label text-ink">
            Full name <span className="text-vermilion-deep">(required)</span>
          </label>
          <input
            id={id('name')}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            onBlur={() => blur('name')}
            aria-invalid={Boolean(visibleError('name'))}
            aria-describedby={describedBy('name')}
            className="field"
          />
          {errorText('name')}
        </div>
        <div className={fieldWrap}>
          <label htmlFor={id('email')} className="t-label text-ink">
            Email <span className="text-vermilion-deep">(required)</span>
          </label>
          <input
            id={id('email')}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            onBlur={() => blur('email')}
            aria-invalid={Boolean(visibleError('email'))}
            aria-describedby={describedBy('email')}
            className="field"
          />
          {errorText('email')}
        </div>
      </div>

      <div className={`${fieldWrap} mt-5`}>
        <label htmlFor={id('vehicle')} className="t-label text-ink">
          Interested vehicle <span className="text-vermilion-deep">(required)</span>
        </label>
        <select
          id={id('vehicle')}
          name="vehicle"
          value={values.vehicle}
          onChange={(e) => {
            set('vehicle', e.target.value);
            blur('vehicle');
          }}
          onBlur={() => blur('vehicle')}
          aria-invalid={Boolean(visibleError('vehicle'))}
          aria-describedby={describedBy('vehicle')}
          className="field select-field"
        >
          <option value="">Choose a vehicle…</option>
          <option value={GENERAL}>General inquiry, no specific vehicle</option>
          {activeBrands.map((b) => (
            <optgroup key={b.id} label={b.name}>
              {vehiclesByBrand(b.id).map((v) => (
                <option key={v.slug} value={v.slug}>
                  {displayName(v)} ({v.chassisCode}, {v.year})
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {errorText('vehicle')}
        {selected && (
          <div className="mt-2 grid grid-cols-[5.5rem_1fr] items-center gap-4 border border-line bg-paper p-2.5">
            <span className="block aspect-[4/3] overflow-hidden bg-paper-deep">
              <Photo id={selected.image} sizes="90px" alt="" className="size-full" />
            </span>
            <span className="min-w-0">
              <span className="t-label block text-meta">
                {getBrand(selected.brand).name} · {selected.year}
              </span>
              <span className="block truncate font-[620]">{displayName(selected)}</span>
              <span className="t-code text-sm text-vermilion-deep">{selected.chassisCode}</span>
            </span>
          </div>
        )}
      </div>

      <div className={`${fieldWrap} mt-5`}>
        <label htmlFor={id('message')} className="t-label text-ink">
          Message <span className="text-vermilion-deep">(required)</span>
        </label>
        <p id={`${id('message')}-hint`} className="text-sm text-meta">
          What are you looking for? Mention condition, specification or history that matters to you.
        </p>
        <textarea
          id={id('message')}
          name="message"
          rows={6}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
          onBlur={() => blur('message')}
          aria-invalid={Boolean(visibleError('message'))}
          aria-describedby={describedBy('message', `${id('message')}-hint`)}
          className="field min-h-36 resize-y leading-relaxed"
        />
        {errorText('message')}
      </div>

      <div className="mt-7 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p id={`${uid}-note`} className="max-w-sm text-sm text-meta">
          Demo form: your details are checked in the browser and never sent or stored.
        </p>
        <button type="submit" className="btn btn-primary min-w-[12rem]" disabled={status === 'checking'} aria-busy={status === 'checking'}>
          {status === 'checking' ? 'Checking…' : 'Prepare inquiry'}
          {status !== 'checking' && <ArrowRight aria-hidden size={16} className="arrow" />}
        </button>
      </div>
    </form>
  );
}

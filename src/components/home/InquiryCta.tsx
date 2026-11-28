import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Stamp } from '../ui/Seal';

interface InquiryCtaProps {
  title?: string;
  body?: string;
  vehicleSlug?: string;
}

/** Closing inquiry block used on the homepage and detail pages. */
export function InquiryCta({
  title = 'Looking for a particular car?',
  body = 'Tell us what you are after, from a specific chassis code to a rough idea of an era. The inquiry form is a working demo: it checks your details and prepares a summary, but this portfolio site does not send messages anywhere.',
  vehicleSlug,
}: InquiryCtaProps) {
  return (
    <section aria-labelledby="inquiry-title" className="shell mt-24 md:mt-32">
      <div className="grid gap-8 border-y-2 border-ink py-10 md:grid-cols-12 md:items-center md:py-14">
        <div className="md:col-span-1">
          <Stamp text="相談" sub="Inquiry" />
        </div>
        <div className="md:col-span-7">
          <h2 id="inquiry-title" className="t-display text-[clamp(1.9rem,3.6vw,3.25rem)]">
            {title}
          </h2>
          <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">{body}</p>
        </div>
        <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
          <Link to={vehicleSlug ? `/contact?vehicle=${vehicleSlug}` : '/contact'} viewTransition className="btn btn-primary">
            Start an inquiry
            <ArrowRight aria-hidden size={16} className="arrow" />
          </Link>
          <Link to="/inventory" viewTransition className="btn btn-ghost">
            Browse inventory
          </Link>
        </div>
      </div>
    </section>
  );
}

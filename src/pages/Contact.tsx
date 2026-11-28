import { useSearchParams } from 'react-router';
import { useDocumentMeta } from '../lib/meta';
import { site } from '../lib/data';
import { SectionHead } from '../components/ui/SectionHead';
import { InquiryForm } from '../components/contact/InquiryForm';

export default function Contact() {
  const [params] = useSearchParams();
  const vehicle = params.get('vehicle') ?? undefined;

  useDocumentMeta({
    title: 'Inquiries',
    description: 'Send an inquiry about a vehicle in the Kuronami archive. This portfolio demo validates the form and prepares a summary without sending anything.',
  });

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead as="h1" jp="お問い合わせ" jpGloss="Inquiries" title="Make an inquiry" />

      <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p className="text-xl leading-relaxed">
            Interested in a car from the archive, or looking for something we do not list? Tell us about it.
          </p>
          <div className="mt-8 border-t border-ink pt-4">
            <p className="t-label text-ink">How this form works</p>
            <p className="mt-2 leading-relaxed text-ink-soft">
              Kuronami Garage is a frontend portfolio project with no backend. The form checks your details and prepares a
              summary of the inquiry, but it does not send anything, store anything or start a conversation with anyone.
            </p>
          </div>

          <dl className="mt-10 border-t border-ink text-[0.9375rem]">
            {[
              ['Email', `${site.contact.email} (placeholder address)`],
              ['Showroom', site.contact.address],
              ['Hours', site.contact.hours],
              ['Social', 'Channels to be announced'],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-3">
                <dt className="t-label pt-0.5 text-meta">{k}</dt>
                <dd className="break-words text-ink-soft">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm key={vehicle ?? 'none'} initialVehicle={vehicle} />
        </div>
      </div>
    </div>
  );
}

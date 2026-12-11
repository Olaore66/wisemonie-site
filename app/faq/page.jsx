import Badge from "@/components/Badge";
import Reveal from "@/components/Reveal";
import FaqAccordion from "@/components/FaqAccordion";
import SectionIllustration from "@/components/SectionIllustration";
import { faqItems } from "@/data/productContent";

export const metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Wisemonie: how envelopes work, spending rules, locks, fees, and who the app is for.",
  alternates: { canonical: "/faq" }
};

export default function FaqPage() {
  return (
    <main className="page-shell page-shell--wide page-faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer }
            }))
          })
        }}
      />
      <Reveal as="section" className="page-hero">
        <SectionIllustration side="left" />
        <Badge icon="help">FAQ</Badge>
        <h1>
          Questions before <span>joining Wisemonie.</span>
        </h1>
        <p>
          Quick answers about how Wisemonie works, what it controls, and what to expect.
        </p>
      </Reveal>

      <FaqAccordion items={faqItems} />
    </main>
  );
}

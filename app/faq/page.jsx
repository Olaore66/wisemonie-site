import FaqStory from "@/components/FaqStory";
import { faqItems } from "@/data/productContent";

export const metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Wisemonie: how envelopes work, spending rules, locks, fees, and who the app is for.",
  alternates: { canonical: "/faq" }
};

export default function FaqPage() {
  return (
    <main className="page-shell page-shell--wide page-tr page-fq">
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
      <section className="fq-hero">
        <h1>You have questions before you trust an app with your money. Good.</h1>
        <p>Here are the ones people ask most, in the order they usually ask them.</p>
      </section>

      <FaqStory items={faqItems} />
    </main>
  );
}

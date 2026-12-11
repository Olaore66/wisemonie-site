import EssentialFirstFlow from "@/components/EssentialFirstFlow";
import Photo from "@/components/Photo";
import FeatureList from "@/components/FeatureList";

export const metadata = {
  title: "Features",
  description:
    "Envelopes, release schedules, spending rules, bills, a clear view of what is available, and help for an unusual expense.",
  alternates: { canonical: "/features" }
};

export default function FeaturesPage() {
  return (
    <main className="page-shell page-shell--wide page-features">
      <section className="feat">
        <div className="feat__hero feat__hero--film">
          <div>
            <h1>Features that keep your plan and your spending aligned.</h1>
            <p>
              Envelopes, release schedules, spending rules, and real-time visibility. Everything you need to spend from your plan, not past it.
            </p>
          </div>
          <Photo
            className="photo--band"
            src="/images/brand/photo-payday-table.webp"
            alt="A man at his dining table on payday, phone in hand, four coloured envelopes in front of him"
            position="center 40%"
            priority
          />
        </div>
        <FeatureList />
      </section>

      <section className="feat-order">
        <div className="feat-order__copy">
          <h2>Essentials first.</h2>
          <Photo
            className="photo--side"
            src="/images/brand/photo-friday-date.webp"
            alt="A couple laughing over suya on a Friday evening out"
          />
        </div>
        <EssentialFirstFlow />
      </section>
    </main>
  );
}

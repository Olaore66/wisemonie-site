import FeatureScenes from "@/components/FeatureScenes";
import PlanVsBank from "@/components/PlanVsBank";
import Photo from "@/components/Photo";
import NextPage from "@/components/NextPage";
import StoreButtons from "@/components/StoreButtons";

export const metadata = {
  title: "Features",
  description:
    "Envelopes, release schedules, spending rules, bills, a clear view of what is available, and an AI assistant that helps you plan.",
  alternates: { canonical: "/features" }
};

export default function FeaturesPage() {
  return (
    <main className="page-shell page-shell--wide page-features">
      <section className="feat__hero feat__hero--film">
        <div>
          <h1>Your plan is on paper. Your money is in the bank.</h1>
          <p>It&apos;s a good plan. The two just never meet.</p>
        </div>
        <Photo
          className="photo--band"
          src="/images/brand/photo-friday-date.webp"
          alt="A couple laughing over suya on a Friday evening out"
          position="center 35%"
          priority
        />
      </section>

      <section className="feat-pvb">
        <div>
          <h2>The plan stays the same. The money keeps moving.</h2>
        </div>
        <PlanVsBank />
      </section>

      <section className="feat-fix">
        <h2>Wisemonie puts the plan inside the money.</h2>
        <p>Every line of your plan becomes an envelope with real money in it.</p>
      </section>

      <FeatureScenes />

      <section className="feat-end">
        <h2>Which envelope comes first for you?</h2>
        <StoreButtons layout="row" placement="features" />
      </section>
      <NextPage href="/who-its-for" label="Next" title="See who it&apos;s built for" />
    </main>
  );
}

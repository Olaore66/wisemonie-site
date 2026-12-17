import FeatureScenes from "@/components/FeatureScenes";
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
          <h1>See what your envelopes can do.</h1>
        </div>
        <Photo
          className="photo--band"
          src="/images/brand/photo-friday-date.webp"
          alt="A couple laughing over suya on a Friday evening out"
          position="center 35%"
          priority
        />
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

import Link from "next/link";
import DayStage from "@/components/DayStage";
import FeatureScenes from "@/components/FeatureScenes";
import MixedBalance from "@/components/MixedBalance";
import StepStory from "@/components/StepStory";
import StoreButtons from "@/components/StoreButtons";
import NextPage from "@/components/NextPage";
import TutorialVideo from "@/components/TutorialVideo";

export const metadata = {
  title: "How It Works",
  description:
    "Add money, give it envelopes, choose when they open, and spend from them. See how Wisemonie keeps your spending to your plan.",
  alternates: { canonical: "/how-it-works" }
};

export default function HowItWorksPage() {
  return (
    <main className="page-shell page-shell--wide page-how">
      <section className="page-hero how-hero">
        <h1>Your bank app shows one number. Your life has many.</h1>
        <p>Rent, tithe, family, debt and daily life. All sitting in one balance.</p>
      </section>

      <section className="how-mix">
        <div>
          <h2>You buy one thing. Whose money was that?</h2>
          <p>The balance only knows it went down.</p>
        </div>
        <MixedBalance />
      </section>

      <section className="how-steps-head">
        <h2>Four steps. Then it runs itself.</h2>
      </section>

      <StepStory />

      <section className="how-week">
        <h2>See how one week goes.</h2>
        <DayStage />
      </section>

      <section className="how-tools">
        <h2>What protects your plan.</h2>
        <FeatureScenes short />
        <Link className="mid-link" href="/features">See every feature</Link>
      </section>

      <section className="how-app">
        <div>
          <h2>See it in the app.</h2>
          <p>Set up your first envelope today.</p>
          <StoreButtons layout="row" placement="how-it-works" />
        </div>
        <TutorialVideo />
      </section>
      <NextPage href="/features" label="Next" title="See what your envelopes can do" />
    </main>
  );
}

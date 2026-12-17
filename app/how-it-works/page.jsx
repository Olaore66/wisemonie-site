import DayStage from "@/components/DayStage";
import Reveal from "@/components/Reveal";
import StepStory from "@/components/StepStory";
import StoreButtons from "@/components/StoreButtons";
import NextPage from "@/components/NextPage";
import TutorialVideo from "@/components/TutorialVideo";

export const metadata = {
  title: "How It Works",
  description:
    "Add money, give it envelopes, choose when they open, and spend from them. See how Wisemonie aligns your finances.",
  alternates: { canonical: "/how-it-works" }
};

export default function HowItWorksPage() {
  return (
    <main className="page-shell page-shell--wide page-how">
      <Reveal as="section" className="page-hero">
        <h1>Four steps. Then it runs itself.</h1>
      </Reveal>

      <StepStory />

      <section className="how-week">
        <h2>Watch a week open.</h2>
        <DayStage />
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

import Photo from "@/components/Photo";
import PersonaStories from "@/components/PersonaStories";
import StoreButtons from "@/components/StoreButtons";
import NextPage from "@/components/NextPage";

export const metadata = {
  title: "Who It's For",
  description:
    "Wisemonie is for anyone whose financial plan and spending don't stay aligned: salary earners, freelancers, students, business owners, and couples.",
  alternates: { canonical: "/who-its-for" }
};

export default function WhoItsForPage() {
  return (
    <main className="page-shell page-shell--wide page-who">
      <section className="feat__hero">
        <div>
          <h1>You make a plan. It slips before the month ends.</h1>
          <p>Different lives. The same gap between the plan and the spending.</p>
        </div>
        <Photo
          className="photo--who"
          src="/images/brand/photo-couple-planning.webp"
          alt="A young couple on their sofa planning the month together on one phone"
          position="center 35%"
          priority
        />
      </section>

      <PersonaStories />

      <section className="feat-end">
        <h2>If one of those was you, start with one envelope.</h2>
        <StoreButtons layout="row" placement="who" />
      </section>

      <NextPage href="/trust" label="Next" title="See where your money is kept" />
    </main>
  );
}

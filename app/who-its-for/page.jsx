import Photo from "@/components/Photo";
import WhoAudience from "@/components/WhoAudience";
import WhoFit from "@/components/WhoFit";
import NextPage from "@/components/NextPage";
import { targetPersona } from "@/data/productContent";

export const metadata = {
  title: "Who It's For",
  description:
    "Wisemonie is for anyone whose financial plan and spending don't stay aligned: salary earners, freelancers, students, business owners, and couples.",
  alternates: { canonical: "/who-its-for" }
};

export default function WhoItsForPage() {
  return (
    <main className="page-shell page-shell--wide page-who">
      <section className="feat">
        <div className="feat__hero">
          <div>
            <h1>{targetPersona.heading}.</h1>
            <p>{targetPersona.intro}</p>
          </div>
          <Photo
            className="photo--who"
            src="/images/brand/photo-couple-planning.webp"
            alt="A young couple on their sofa planning the month together on one phone"
            position="center 35%"
            priority
          />
        </div>
        <WhoAudience />
      </section>

      <section className="feat-order">
        <div className="feat-order__copy">
          <h2>If that's you.</h2>
          <Photo
            className="photo--side"
            src="/images/brand/photo-market-trader.webp"
            alt="A fabric trader at her market stall checking her phone"
            position="center 30%"
          />
        </div>
        <WhoFit />
      </section>
      <NextPage href="/trust" label="Next" title="See where your money is kept" />
    </main>
  );
}

import Photo from "@/components/Photo";
import Icon from "@/components/Icon";
import StoreButtons from "@/components/StoreButtons";
import NextPage from "@/components/NextPage";
import { TrustStay, TrustLayers } from "@/components/TrustScenes";

export const metadata = {
  title: "Trust",
  description:
    "Your money lives with a regulated bank. Wisemonie adds the plan layer: envelopes, rules, and timing you control.",
  alternates: { canonical: "/trust" }
};

const answers = [
  {
    icon: "lock",
    title: "Locks only when you say",
    text: "Scheduled envelopes open on your time. Hard locks stay shut till the date you set."
  },
  {
    icon: "tune",
    title: "Change the plan any time",
    text: "New job, new commitment? Update your envelopes and the new plan takes over."
  },
  {
    icon: "receipt",
    title: "Fees before you pay",
    text: "Any transaction fee shows before you confirm. No surprise charges."
  },
  {
    icon: "account_balance",
    title: "Not a bank",
    text: "Wisemonie doesn't hold deposits. Rubies Microfinance Bank does."
  }
];

export default function TrustPage() {
  return (
    <main className="page-shell page-shell--wide page-tr">
      <section className="feat__hero">
        <div>
          <span className="chapter">01 · The question</span>
          <h1>Before you put money in any app, you ask: who is holding it?</h1>
          <p>Fair question. Here is the straight answer.</p>
        </div>
        <Photo
          className="photo--who"
          src="/images/brand/photo-parents-veranda.webp"
          alt="An older couple on their veranda smiling at a message on their phone"
          position="center 35%"
          priority
        />
      </section>

      <section className="tr-sec tr-sec--stay">
        <div className="tr-sec__copy">
          <span className="chapter">02 · Until you know</span>
          <h2>So the money stays where it always was. In one balance.</h2>
        </div>
        <TrustStay />
      </section>

      <section className="tr-sec">
        <div className="tr-sec__copy">
          <span className="chapter">03 · Who does what</span>
          <h2>The bank holds the money. Wisemonie holds the plan. You hold the say.</h2>
        </div>
        <TrustLayers />
      </section>

      <section className="tr-sec tr-sec--cards">
        <span className="chapter">04 · What keeps it honest</span>
        <ul className="tr-cards">
          {answers.map((answer) => (
            <li key={answer.title}>
              <Icon name={answer.icon} />
              <h3>{answer.title}</h3>
              <p>{answer.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="feat-end">
        <h2>Start with one envelope. See how it feels.</h2>
        <StoreButtons layout="row" placement="trust" />
      </section>

      <NextPage href="/faq" label="Still have questions?" title="Read the FAQ" />
    </main>
  );
}

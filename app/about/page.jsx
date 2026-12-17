import Link from "next/link";
import Icon from "@/components/Icon";
import MonthCalendar from "@/components/MonthCalendar";
import StoreButtons from "@/components/StoreButtons";

export const metadata = {
  title: "About",
  description:
    "Why Wisemonie exists: everyone makes a plan when money comes in, and nothing in a regular bank account holds it. Wisemonie gives the plan somewhere to live.",
  alternates: { canonical: "/about" }
};

const parts = [
  { href: "/how-it-works", title: "How it works", text: "Four steps. Then it runs itself." },
  { href: "/features", title: "Features", text: "Envelopes, opening times, rules and more." },
  { href: "/who-its-for", title: "Who it's for", text: "Salary earners, students, freelancers, business owners, couples." }
];

export default function AboutPage() {
  return (
    <main className="page-shell page-shell--wide page-tr page-ab">
      <section className="fq-hero">
        <h1>Everyone makes a plan when money comes in.</h1>
        <p>Rent, tithe, family, debt, daily life. Worked out to the last naira.</p>
      </section>

      <section className="tr-sec">
        <div className="tr-sec__copy">
          <h2>Then the month happens.</h2>
        </div>
        <MonthCalendar />
      </section>

      <section className="ab-why">
        <h2>Nothing in a regular bank account holds the plan. So we built something that does.</h2>
        <p>
          It was never about discipline. Wisemonie gives every naira a purpose before it&apos;s
          spent: its own envelope, the time it opens, and rules you set.
        </p>
      </section>

      <ul className="ab-parts">
        {parts.map((part) => (
          <li key={part.href}>
            <Link href={part.href}>
              <strong>{part.title}</strong>
              <span>{part.text}</span>
              <span className="ab-parts__arrow" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="ab-note">
        <Icon name="info" />
        <div>
          <h2>Important disclosure</h2>
          <p>
            Wisemonie is not a bank or financial institution. Payments and transfers in the app are
            processed by licensed third-party providers and partner institutions. Wisemonie does not
            hold or store customer funds. Registration, planning and transactions all happen inside
            the Wisemonie app.
          </p>
        </div>
      </section>

      <section className="feat-end">
        <h2>Give your plan somewhere to live.</h2>
        <StoreButtons layout="row" placement="about" />
      </section>
    </main>
  );
}

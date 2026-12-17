import Link from "next/link";
import BlowUpLine from "@/components/BlowUpLine";
import MonthDrain from "@/components/MonthDrain";
import Envelope from "@/components/Envelope";
import FeatureScenes from "@/components/FeatureScenes";
import { ClockFace, CountUp, FloatingCards, OpeningEnvelope } from "@/components/MotionBits";
import { PushCard } from "@/components/PushNotification";
import Photo from "@/components/Photo";
import InflowStage from "@/components/InflowStage";
import LeverageScenes from "@/components/LeverageScenes";
import PhoneReel from "@/components/PhoneReel";
import ImpactCarousel from "@/components/ImpactCarousel";
import Rise from "@/components/Rise";
import SalaryAllocation from "@/components/SalaryAllocation";
import StoreButtons from "@/components/StoreButtons";
import { testimonials, weekCalendar } from "@/data/productContent";
import { playUrl } from "@/data/store";

// Named reviewers first; every review is a real Google Play review.
const impactReviews = [...testimonials].sort(
  (a, b) => Number(a.name === "airdrop scavenger") - Number(b.name === "airdrop scavenger")
);

const paydayCards = [
  { title: "Rent", meta: "Locked till the 30th", amount: "₦80,000", tone: "ink" },
  { title: "Tithe", meta: "Opens Sun 8:00am", amount: "₦5,000", tone: "teal" },
  { title: "Fun / date night", meta: "Opens Fri 6:00pm", amount: "₦3,000", tone: "lime" }
];

const beats = [
  ["Monday", "Transport"],
  ["Friday", "Fun / date night"],
  ["Sunday", "Tithe"]
].map(([dayName, label]) => {
  const day = weekCalendar.days.find((entry) => entry.full === dayName);
  const item = day.items.find((entry) => entry.label === label);
  return { day: day.full, time: item.time, label: item.label, amount: item.amount };
});

export default function HomePage() {
  return (
    <main className="home">
      <section className="open">
        <div className="open__inner">
          <div className="open__copy">
            <h1>
              Plan your money.
              <br />
              Spend from the plan.
            </h1>
            <p className="open__lede">
              Every naira gets an envelope. The envelope opens when you said it should.
            </p>
            <StoreButtons layout="row" placement="hero" qr />
            <ul className="trust-strip">
              <li>Money held by Rubies Microfinance Bank, regulated by the CBN</li>
            </ul>
          </div>
          <div className="open__stage">
            <img
              className="open__mark"
              src="/images/brand/envelopes.svg"
              alt=""
            />
            <PhoneReel />
          </div>
        </div>
      </section>

      <Rise className="split" id="split">
        <div className="split__inner">
          <div className="split__copy">
            <span className="chapter">01 · The plan in your head</span>
            <h2>
              <CountUp to={140000} /> is already spoken for.
            </h2>
            <p>₦200,000 comes in. You already know where most of it is going. Your balance doesn&apos;t.</p>
          </div>
          <SalaryAllocation />
        </div>
      </Rise>

      <Rise className="drain-sec" id="month">
        <div className="drain-sec__inner">
          <span className="chapter">02 · A month on one balance</span>
          <h2>The number never says no.</h2>
          <MonthDrain />
        </div>
      </Rise>

      <Rise className="blowup">
        <BlowUpLine />
      </Rise>

      <Rise className="lev" id="why">
        <div className="lev__inner">
          <span className="chapter">03 · The fix</span>
          <h2>
            <span>You&apos;re not bad with money.</span> <span>It&apos;s all in one balance.</span>
          </h2>
          <p className="lev__line">Same income. Clearer decisions.</p>
          <LeverageScenes />
        </div>
      </Rise>

      <Rise className="clock" id="week">
        <div className="clock__inner">
          <div className="clock__head">
            <h2>It opens on a clock.</h2>
            <Photo
              className="photo--clock"
              src="/images/brand/photo-morning-commute.webp"
              alt="A woman at a Lagos bus stop at sunrise, checking her phone"
              position="center 30%"
            >
              <ClockFace hour={7} minute={0} label="Mon 7:00am" />
            </Photo>
          </div>
          <p>The rest of the week follows the same rule.</p>
          <ol className="clock__beats">
            {beats.map((beat, index) => (
              <li key={beat.day}>
                <OpeningEnvelope index={index}>
                  <Envelope className={`clock__env clock__env--${index + 1}`} />
                </OpeningEnvelope>
                <span className="clock__when">
                  {beat.day}
                  <span>{beat.time}</span>
                </span>
                <strong>{beat.label}</strong>
                <span className="clock__amount">{beat.amount}</span>
              </li>
            ))}
          </ol>
          <p className="clock__total">
            The week comes to {weekCalendar.summary.weeklyTotal}. Rent and debt stay locked.
          </p>
          <Link className="mid-link" href="/how-it-works">
            Watch the whole week open
          </Link>
        </div>
      </Rise>

      <Rise className="inflow" id="income">
        <div className="inflow__inner">
          <h2>However your money comes in.</h2>
          <p className="inflow__lede">It lands in your rhythm. It opens on your plan.</p>
          <InflowStage />
          <div className="mid-cta">
            <p>The next money that comes in, give it a job first.</p>
            <StoreButtons layout="row" placement="income" />
          </div>
        </div>
      </Rise>

      <Rise className="band" id="features">
        <div className="band__inner">
          <div className="band__head">
            <div>
              <span className="chapter">04 · The tools</span>
              <h2>Features that keep your plan and your spending aligned.</h2>
              <p>
                Envelopes, release schedules, spending rules, and real-time visibility. Everything you need to spend from your plan, not past it.
              </p>
              <Link className="band__more" href="/features">
                See every feature
              </Link>
            </div>
            <Photo
              className="photo--band"
              src="/images/brand/photo-payday-table.webp"
              alt="A man at his dining table, phone in hand, four coloured envelopes in front of him"
              position="center 40%"
            >
              <FloatingCards cards={paydayCards} />
            </Photo>
          </div>
          <FeatureScenes short />
        </div>
      </Rise>

      <Rise className="reviews impact-section" id="reviews">
        <div className="reviews__inner">
          <div className="impact__head">
            <div>
              <p className="impact__eyebrow">From Google Play</p>
              <h2>Impact on users</h2>
            </div>
            <p className="impact__lede">
              What people say once their money has a plan. Every quote is a real review, in their own words.
            </p>
          </div>
          <ImpactCarousel reviews={impactReviews} />
          <a className="reviews__source" href={playUrl("reviews")} target="_blank" rel="noopener">
            Read every review on Google Play
          </a>
        </div>
      </Rise>

      <Rise className="close" id="download">
        <div className="close__inner close__inner--photo">
          <div className="close__copy">
            <h2>Rubies holds the money.</h2>
            <p>
              Funds sit with Rubies Microfinance Bank under CBN regulation. Wisemonie is the plan.
            </p>
            <StoreButtons layout="row" placement="closing" qr />
          </div>
          <Photo
            className="photo--close"
            src="/images/brand/photo-parents-veranda.webp"
            alt="An older couple on their veranda smiling at a message on their phone"
            position="center 35%"
          >
            <PushCard
              className="push--photo"
              title="'Parents' envelope released"
              body="₦5,000 is ready to send."
              when="Sat 9:00am"
            />
          </Photo>
        </div>
      </Rise>
    </main>
  );
}

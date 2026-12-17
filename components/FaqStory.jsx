"use client";

import Link from "next/link";
import { useRef } from "react";
import { useInView } from "framer-motion";
import FaqAccordion from "@/components/FaqAccordion";
import Icon from "@/components/Icon";
import StoreButtons from "@/components/StoreButtons";

// The FAQ told in the site's order: is this me, will it trap my money,
// who holds it, how do I start. Each group has a small picture of its answer.
const people = ["Salary earners", "Students", "Freelancers", "Business owners", "Couples"];

function FitArt() {
  return (
    <div className="fq-art fq-art--fit" aria-hidden="true">
      {people.map((person, index) => (
        <span key={person} style={{ "--i": index }}>{person}</span>
      ))}
    </div>
  );
}

function AccessArt() {
  return (
    <div className="fq-art fq-art--access" aria-hidden="true">
      <div className="fq-env">
        <span className="fq-env__tag">
          <Icon name="schedule" />
          Sat 9:00am
        </span>
        <span className="fq-env__body">
          <span className="fq-env__flap" />
          <span className="fq-env__lock"><Icon name="lock" /></span>
          <span className="fq-env__open"><Icon name="lock_open" /></span>
        </span>
        <strong>Family</strong>
        <span className="fq-env__note">Opens on your time</span>
      </div>
    </div>
  );
}

function SafeArt() {
  return (
    <ol className="fq-art fq-art--safe" aria-hidden="true">
      <li style={{ "--i": 0 }}><strong>You</strong> set the locks</li>
      <li style={{ "--i": 1 }}><strong>Wisemonie</strong> keeps the plan</li>
      <li style={{ "--i": 2 }}><strong>Rubies Microfinance Bank</strong> holds the money</li>
    </ol>
  );
}

const groups = [
  { key: "fit", title: "Is this for me?", Art: FitArt, more: { href: "/who-its-for", label: "See your story" } },
  { key: "access", title: "What if I need my money?", Art: AccessArt, more: { href: "/how-it-works", label: "Watch a week open" } },
  { key: "safe", title: "Who holds my money? What does it cost?", Art: SafeArt, more: { href: "/trust", label: "See who does what" } },
  { key: "start", title: "How do I start?", Art: null, more: null }
];

function Group({ group, items }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.3, once: true });
  const { Art } = group;
  return (
    <section ref={ref} className={`fq-group fq-group--${group.key}${inView ? " is-playing" : ""}`}>
      <div className="fq-group__side">
        <h2>{group.title}</h2>
        {Art ? <Art /> : <StoreButtons layout="row" placement="faq" />}
        {group.more ? (
          <Link className="mid-link" href={group.more.href}>{group.more.label}</Link>
        ) : null}
      </div>
      <FaqAccordion items={items} />
    </section>
  );
}

export default function FaqStory({ items }) {
  return groups.map((group) => (
    <Group key={group.key} group={group} items={items.filter((item) => item.group === group.key)} />
  ));
}

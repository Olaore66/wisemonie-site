import Link from "next/link";

// Ends an inner page by handing the reader on to the next part of the story.
export default function NextPage({ href, label, title }) {
  return (
    <Link className="next-page" href={href}>
      <span>
        <small>{label}</small>
        <strong>{title}</strong>
      </span>
      <span className="next-page__arrow" aria-hidden="true">→</span>
    </Link>
  );
}

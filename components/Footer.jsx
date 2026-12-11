import Link from "next/link";
import StoreButtons from "@/components/StoreButtons";

const productLinks = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/features", label: "Features" },
  { href: "/who-its-for", label: "Who it's for" },
  { href: "/faq", label: "FAQ" }
];

const companyLinks = [
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/trust", label: "Trust" },
  { href: "/contact", label: "Contact" }
];

const legalLinks = [
  { href: "/terms-of-use", label: "Terms of Use" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/cookie-policy", label: "Cookie Policy" },
  { href: "/security", label: "Security" },
  { href: "/delete-account", label: "Delete account" }
];

const SUPPORT_EMAIL = "wisemoniehelpdesk@gmail.com";

const socialLinks = [
  { href: "https://www.instagram.com/wisemonie_app/", label: "Instagram", icon: "instagram" },
  { href: "https://x.com/wisemonie_app", label: "X", icon: "x" },
  { href: "https://www.facebook.com/wisemonie_app", label: "Facebook", icon: "facebook" },
  { href: "https://www.tiktok.com/@wisemonie_app", label: "TikTok", icon: "tiktok" },
  { href: "https://whatsapp.com/channel/0029Vb6kU683bbUy3azQF047", label: "WhatsApp", icon: "whatsapp" }
];

function SocialIcon({ name }) {
  const paths = {
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </>
    ),
    x: <path d="M4 4l7.2 8.4L4.6 20h2.8l5.1-5.9 5 5.9H20l-7-8.2L19.4 4h-2.8l-4.9 5.6L7 4H4z" />,
    facebook: (
      <path d="M13.5 21v-7.5h2.5l.4-3H13.5v-2c0-.9.3-1.5 1.6-1.5H16.6V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4v2.4H8v3h2.2V21h3.3z" />
    ),
    tiktok: (
      <path d="M20 8.5a5.7 5.7 0 0 1-3.4-1.1v6.9a5 5 0 1 1-5-5c.3 0 .6 0 .8.1v2.5a2.6 2.6 0 1 0 1.8 2.5V3h2.4a3.4 3.4 0 0 0 3.4 3.1V8.5z" />
    ),
    whatsapp: (
      <>
        <path d="M5.2 19l1-3A7.8 7.8 0 1 1 9 18.3l-3.8.7z" />
        <path d="M9.2 8.4c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.5c.1.2.1.4 0 .6l-.4.5c-.1.2-.1.3 0 .5.4.8 1.2 1.6 2.2 2.1.2.1.4.1.5-.1l.6-.7c.1-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .7-.5 1.6-1.1 1.9-.6.3-2.7.4-5.1-1.9-2.4-2.3-2.8-4.4-2.5-5 .2-.3.6-.9.9-1.1z" />
      </>
    )
  };

  return (
    <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function FooterColumn({ title, links }) {
  return (
    <nav className="ft-col" aria-label={title}>
      <h3>{title}</h3>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft__inner">
        <div className="ft__top">
          <div className="ft__brand">
            <img src="/images/logo2.svg" alt="Wisemonie" />
            <p>Your plan. Your spending. Always aligned.</p>
          </div>
          <div className="ft__get">
            <p>Get Wisemonie</p>
            <StoreButtons layout="row" placement="footer" />
          </div>
        </div>

        <div className="ft__mid">
          <div className="ft__cols">
            <FooterColumn title="Product" links={productLinks} />
            <FooterColumn title="Company" links={companyLinks} />
            <FooterColumn title="Legal" links={legalLinks} />
          </div>

          <div className="ft__reach">
            <h3>Need help?</h3>
            <a className="ft__mail" href={`mailto:${SUPPORT_EMAIL}`}>
              {SUPPORT_EMAIL}
            </a>
            <ul className="ft__social" aria-label="Wisemonie on social media">
              {socialLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener" aria-label={link.label} title={link.label}>
                    <SocialIcon name={link.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="ft__bottom">
          <p>
            Wisemonie Digital Technologies Limited. Wisemonie is not a bank. Funds are held by Rubies
            Microfinance Bank, regulated by the Central Bank of Nigeria.
          </p>
          <p>&copy; 2026 Wisemonie. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

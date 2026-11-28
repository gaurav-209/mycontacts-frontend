import { useId } from "react";

// MyContacts mark: an address book (person on a page, binder tabs on the side). Same artwork as public/favicon.svg.
export default function Logo({ className = "" }) {
  // Unique gradient id per copy: if two logos share one and the first sits in a hidden panel, the gradient doesn't render.
  const gradient = `mc-logo-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradient})`} />
      <rect x="17" y="13" width="32" height="38" rx="5" fill="#fff" />
      <rect x="13" y="20" width="8" height="4" rx="2" fill="#BFDBFE" />
      <rect x="13" y="30" width="8" height="4" rx="2" fill="#BFDBFE" />
      <rect x="13" y="40" width="8" height="4" rx="2" fill="#BFDBFE" />
      <circle cx="33" cy="27" r="6" fill="#2563EB" />
      <path d="M22.5 44c1.4-5.6 5.6-8.5 10.5-8.5s9.1 2.9 10.5 8.5" fill="#2563EB" />
    </svg>
  );
}

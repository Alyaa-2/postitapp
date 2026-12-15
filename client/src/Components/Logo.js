// Logo: magnifying glass with a location pin (from the prototype)
const Logo = ({ size = 26, color = "currentColor" }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} style={{ color }} aria-hidden="true">
    <circle cx="26" cy="26" r="17" fill="none" stroke="currentColor" strokeWidth="5" />
    <line x1="39" y1="39" x2="56" y2="56" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    <path d="M26 12a9 9 0 0 0-9 9c0 7 9 16 9 16s9-9 9-16a9 9 0 0 0-9-9z" fill="#10B981" />
    <circle cx="26" cy="21" r="3.5" fill="#fff" />
  </svg>
);

export default Logo;

import { avatarSrc, isUpload } from "../../utils/avatars";

const ART = {
  "preset:fox": (
    <>
      <circle cx="32" cy="32" r="32" fill="#ffedd5" />
      <path d="M12 12l14 9h12l14-9-3 24-17 18-17-18z" fill="#f97316" />
      <path d="M16 34l16 20 16-20-10 3-6 8-6-8z" fill="#fff" />
      <path d="M22 31h4m12 0h4" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="50" r="4" fill="#1e293b" />
    </>
  ),
  "preset:sleuth": (
    <>
      <circle cx="32" cy="32" r="32" fill="#e0f2fe" />
      <circle cx="32" cy="36" r="15" fill="#fcd9b6" />
      <path d="M19 27c0-22 26-22 26 0z" fill="#92400e" />
      <rect x="11" y="25" width="42" height="5" rx="2.5" fill="#78350f" />
      <circle cx="26" cy="36" r="2" fill="#1e293b" />
      <circle cx="39" cy="36" r="6" fill="#bae6fd" stroke="#1e293b" strokeWidth="2.5" />
      <path d="M43 41l8 9" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  "preset:panda": (
    <>
      <circle cx="32" cy="32" r="32" fill="#d1fae5" />
      <path d="M11 20a8 8 0 1 1 16 0 8 8 0 1 1-16 0m26 0a8 8 0 1 1 16 0 8 8 0 1 1-16 0" fill="#1e293b" />
      <circle cx="32" cy="35" r="20" fill="#fff" />
      <ellipse cx="23" cy="33" rx="5" ry="7" transform="rotate(35 23 33)" fill="#1e293b" />
      <ellipse cx="41" cy="33" rx="5" ry="7" transform="rotate(-35 41 33)" fill="#1e293b" />
      <path d="M24 32h.1m15.8 0h.1" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="32" cy="43" rx="4" ry="3" fill="#1e293b" />
    </>
  ),
};

export default function Avatar({ value, name, size = "h-24 w-24", text = "text-4xl" }) {
  if (isUpload(value)) {
    return <img src={avatarSrc(value)} alt={name} className={`${size} rounded-full object-cover`} />;
  }
  if (ART[value]) {
    return (
      <svg viewBox="0 0 64 64" role="img" aria-label={name} className={`${size} rounded-full`}>
        {ART[value]}
      </svg>
    );
  }
  return (
    <span className={`${size} ${text} flex items-center justify-center rounded-full bg-brand-700 font-bold text-white`}>
      {name ? name.charAt(0).toUpperCase() : "?"}
    </span>
  );
}

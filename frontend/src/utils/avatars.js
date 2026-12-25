export const PRESETS = [
  { key: "preset:fox", label: "Fox" },
  { key: "preset:sleuth", label: "Sleuth" },
  { key: "preset:panda", label: "Panda" },
];

export const isUpload = (value) =>
  Boolean(value) && (value.startsWith("/uploads/") || value.startsWith("data:image"));

export const avatarSrc = (value) =>
  new URL(value, import.meta.env.VITE_API_URL).href;

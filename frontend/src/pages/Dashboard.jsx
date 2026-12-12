import { useCallback, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api/client";

const PRESETS = [
  { key: "preset:fox", label: "Fox", emoji: "🦊", bg: "bg-orange-100" },
  { key: "preset:sleuth", label: "Sleuth", emoji: "🕵️", bg: "bg-sky-100" },
  { key: "preset:panda", label: "Panda", emoji: "🐼", bg: "bg-emerald-100" },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const OUTPUT_SIZE = 256;

function isUpload(value) {
  return typeof value === "string" && value.startsWith("data:image");
}

function Avatar({ value, name, size = "h-24 w-24", text = "text-4xl" }) {
  const preset = PRESETS.find((p) => p.key === value);

  if (isUpload(value)) {
    return (
      <img
        src={value}
        alt={name}
        className={`${size} rounded-full object-cover`}
      />
    );
  }

  if (preset) {
    return (
      <div
        className={`${size} ${preset.bg} flex items-center justify-center rounded-full ${text}`}
      >
        {preset.emoji}
      </div>
    );
  }

  return (
    <div
      className={`${size} ${text} flex items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700`}
    >
      {name ? name.charAt(0).toUpperCase() : "?"}
    </div>
  );
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error("Could not load the image"));
    img.onload = () => resolve(img);
    img.src = src;
  });
}

async function getCroppedImage(src, area) {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  ctx.drawImage(
    img,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    OUTPUT_SIZE,
    OUTPUT_SIZE,
  );
  return canvas.toDataURL("image/jpeg", 0.85);
}

function formatUtc(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user.full_name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pendingAvatar, setPendingAvatar] = useState(undefined);
  const [cropSrc, setCropSrc] = useState(null);
  const [cropTitle, setCropTitle] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState(null);
  const fileRef = useRef(null);

  const hasPending = pendingAvatar !== undefined;
  const displayAvatar = hasPending ? pendingAvatar : profile.avatar_url;
  const canEditPhoto = isUpload(displayAvatar);

  const played = profile.games_played ?? 0;
  const won = profile.games_won ?? 0;
  const winRate = played > 0 ? Math.round((won / played) * 100) : 0;
  const playerId = `PLY-3OS-${String(profile.id).padStart(4, "0")}`;
  const roleLabel = profile.role === "admin" ? "Admin" : "Player";

  const onCropComplete = useCallback((_, areaPixels) => {
    setCroppedArea(areaPixels);
  }, []);

  function applyUser(next) {
    setProfile(next);
    if (typeof setUser === "function") setUser(next);
  }

  function resetMessages() {
    setError("");
    setSuccess("");
  }

  function openCropper(src, title) {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedArea(null);
    setCropTitle(title);
    setCropSrc(src);
  }

  async function handleSaveName(e) {
    e.preventDefault();
    resetMessages();

    const trimmed = nameInput.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      setError("Full name must be 2-100 characters");
      return;
    }

    setSaving(true);
    try {
      const data = await api("/auth/profile", {
        method: "PATCH",
        body: { name: trimmed },
      });
      applyUser(data.user);
      setEditing(false);
      setSuccess("Profile updated");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleCancelEdit() {
    setNameInput(profile.full_name);
    setEditing(false);
    resetMessages();
  }

  function handleEditPhoto() {
    resetMessages();
    if (!canEditPhoto) return;
    openCropper(displayAvatar, "Edit your photo");
  }

  function handleChangePhoto() {
    resetMessages();
    fileRef.current?.click();
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    resetMessages();

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Only JPG or PNG images are allowed");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("Image must be 5 MB or smaller");
      return;
    }

    try {
      const dataUrl = await readFile(file);
      openCropper(dataUrl, "Crop your new photo");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleCancelCrop() {
    if (saving) return;
    setCropSrc(null);
  }

  async function handleSaveCrop() {
    if (!cropSrc || !croppedArea) return;
    resetMessages();
    setSaving(true);
    try {
      const result = await getCroppedImage(cropSrc, croppedArea);
      const data = await api("/auth/avatar", {
        method: "PATCH",
        body: { avatar: result },
      });
      applyUser(data.user);
      setPendingAvatar(undefined);
      setCropSrc(null);
      setSuccess("Photo saved");
    } catch (err) {
      setError(err.message);
      setCropSrc(null);
    } finally {
      setSaving(false);
    }
  }

  function handlePickPreset(key) {
    resetMessages();
    setPendingAvatar(key === profile.avatar_url ? undefined : key);
  }

  function handleResetPhoto() {
    resetMessages();
    setPendingAvatar(profile.avatar_url ? null : undefined);
  }

  function handleDiscardPhoto() {
    resetMessages();
    setPendingAvatar(undefined);
  }

  async function handleSavePending() {
    resetMessages();
    setSaving(true);
    try {
      const data = await api("/auth/avatar", {
        method: "PATCH",
        body: { avatar: pendingAvatar },
      });
      applyUser(data.user);
      setPendingAvatar(undefined);
      setSuccess("Photo saved");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function currentPhotoText() {
    if (!displayAvatar) return "Current photo: default initial";
    if (isUpload(displayAvatar)) return "Current photo: your upload";
    const preset = PRESETS.find((p) => p.key === displayAvatar);
    return `Current photo: ${preset ? preset.label : "preset"} avatar`;
  }

  return (
    <Container className="py-8 sm:py-12">
      <div className="flex flex-col gap-4">
        <Alert>{error}</Alert>
        {success && <Alert type="success">{success}</Alert>}

        {hasPending && (
          <div className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-slate-700">
              You have unsaved photo changes.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleSavePending}
                disabled={saving}
                className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
              <button
                type="button"
                onClick={handleDiscardPhoto}
                disabled={saving}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <Avatar
                value={displayAvatar}
                name={profile.full_name}
                size="h-28 w-28"
                text="text-5xl"
              />
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {roleLabel} Role
                  </span>
                  <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                    Active Player
                  </span>
                </div>

                {editing ? (
                  <form
                    onSubmit={handleSaveName}
                    className="mt-3 flex flex-col gap-2 sm:flex-row"
                  >
                    <input
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      maxLength={100}
                      autoFocus
                      className="min-h-11 rounded-lg border border-slate-300 px-3 text-lg"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                    >
                      {saving ? "Saving..." : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <h1 className="mt-3 text-3xl font-bold text-slate-900">
                    {profile.full_name}
                  </h1>
                )}

                <p className="mt-1 text-sm text-slate-600">
                  Account created {formatUtc(profile.created_at)} UTC
                </p>
              </div>
            </div>

            {!editing && (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleEditPhoto}
                  disabled={saving || !canEditPhoto}
                  title={
                    canEditPhoto
                      ? "Crop your current photo"
                      : "Upload a photo first to edit it"
                  }
                  className="min-h-11 rounded-lg border border-brand-100 bg-brand-50 px-4 font-semibold text-brand-700 hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Edit Photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setEditing(true);
                  }}
                  className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700"
                >
                  Edit Profile
                </button>
              </div>
            )}
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Account Details</h2>
            <p className="mt-1 text-sm text-slate-600">
              Your registered identity, assigned role, and creation time.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-brand-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Full name
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {profile.full_name}
                </p>
              </div>
              <div className="rounded-xl bg-brand-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Assigned role
                </p>
                <p className="mt-1 font-semibold capitalize text-slate-900">
                  {profile.role}
                </p>
              </div>
              <div className="rounded-xl bg-brand-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Email
                </p>
                <p className="mt-1 break-all font-semibold text-slate-900">
                  {profile.email}
                </p>
              </div>
              <div className="rounded-xl bg-brand-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Player ID
                </p>
                <p className="mt-1 font-mono font-semibold text-slate-900">
                  {playerId}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Profile Picture</h2>
            <p className="mt-1 text-sm text-slate-600">
              Pick a preset avatar or upload and crop your own JPG or PNG.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3">
              {PRESETS.map((preset) => {
                const selected = displayAvatar === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    disabled={saving}
                    onClick={() => handlePickPreset(preset.key)}
                    className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 ${
                      selected ? "border-brand-600" : "border-slate-200"
                    }`}
                  >
                    <Avatar
                      value={preset.key}
                      name={preset.label}
                      size="h-14 w-14"
                      text="text-2xl"
                    />
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-sm text-slate-600">{currentPhotoText()}</p>

            <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={handleChangePhoto}
                disabled={saving}
                className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                Change Photo
              </button>
              <button
                type="button"
                onClick={handleResetPhoto}
                disabled={saving || !displayAvatar}
                className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                Reset
              </button>
              {hasPending && (
                <button
                  type="button"
                  onClick={handleSavePending}
                  disabled={saving}
                  className="min-h-11 rounded-lg bg-emerald-600 px-4 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              )}
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />
          </section>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Games played"
            value={played}
            hint={played === 0 ? "No games yet" : "Total rounds played"}
          />
          <StatCard
            label="Win rate"
            value={`${winRate}%`}
            hint={`${won} ${won === 1 ? "victory" : "victories"}`}
          />
          <StatCard
            label="Games won"
            value={won}
            hint={`${Math.max(played - won, 0)} lost`}
          />
        </div>
      </div>

      {cropSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">{cropTitle}</h2>
            <p className="mt-1 text-sm text-slate-600">
              Drag to move the image and use the slider to zoom.
            </p>

            <div className="relative mt-4 h-72 overflow-hidden rounded-xl bg-slate-900">
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <label className="mt-4 block text-sm font-medium text-slate-700">
              Zoom
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-2 w-full"
              />
            </label>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelCrop}
                disabled={saving}
                className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCrop}
                disabled={saving || !croppedArea}
                className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}
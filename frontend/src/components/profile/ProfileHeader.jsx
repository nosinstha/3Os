import Avatar from "../ui/Avatar";
import NameForm from "./NameForm";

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

export default function ProfileHeader({
  profile,
  avatar,
  editing,
  saving,
  canEditPhoto,
  onStartEdit,
  onSaveName,
  onCancelEdit,
  onEditPhoto,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:gap-6 sm:text-left">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-5">
          <Avatar
            value={avatar}
            name={profile.full_name}
            size="h-20 sm:h-28 w-20 sm:w-28"
            text="text-5xl"
          />

          <div>
            {editing ? (
              <NameForm
                initialName={profile.full_name}
                saving={saving}
                onSave={onSaveName}
                onCancel={onCancelEdit}
              />
            ) : (
              <h2 className="mt-3 text-xl sm:text-3xl font-bold text-slate-900">
                {profile.full_name}
              </h2>
            )}

            <p className="mt-1 text-sm text-slate-600 max-sm:hidden">
              Account created {formatUtc(profile.created_at)} UTC
            </p>
          </div>
        </div>

        {!editing && (
          <div className="flex w-full gap-3 sm:w-auto">
            <button
              type="button"
              onClick={onStartEdit}
              disabled={saving}
              className="min-h-11 flex-1 rounded-lg bg-brand-600 px-4 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60 sm:flex-none"
            >
              Edit Profile
            </button>

            <button
              type="button"
              onClick={onEditPhoto}
              disabled={saving || !canEditPhoto}
              title={canEditPhoto ? "Crop your current photo" : "Upload a photo first to edit it"}
              className="min-h-11 flex-1 rounded-lg border border-brand-100 bg-brand-50 px-4 font-semibold text-brand-700 hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              Edit Photo
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import ProfileHeader from "../components/profile/ProfileHeader";
import AccountDetails from "../components/profile/AccountDetails";
import AvatarPicker from "../components/profile/AvatarPicker";
import ProfileStats from "../components/profile/ProfileStats";
import CropModal from "../components/profile/CropModal";
import { getCroppedImage } from "../components/profile/cropImage";
import { readFile } from "../components/profile/readFile";
import { useAuth } from "../hooks/useAuth";
import { isUpload, avatarSrc } from "../utils/avatars";
import { updateName, uploadAvatar, setPresetAvatar, removeAvatar } from "../api/profileApi";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function Profile() {
  const { user, setUser } = useAuth();

  const [profile, setProfile] = useState(user);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pendingAvatar, setPendingAvatar] = useState(undefined);
  const [cropper, setCropper] = useState(null);

  useEffect(() => {
    if (!error && !success) return;

    const timer = setTimeout(() => {
      setError("");
      setSuccess("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [error, success]);

  const hasPending = pendingAvatar !== undefined;
  const displayAvatar = hasPending ? pendingAvatar : profile.avatar_url;
  const canEditPhoto = isUpload(displayAvatar);

  function applyUser(next) {
    setProfile(next);
    setUser(next);
  }

  function resetMessages() {
    setError("");
    setSuccess("");
  }

  function handleStartEdit() {
    resetMessages();
    setEditing(true);
  }

  function handleCancelEdit() {
    resetMessages();
    setEditing(false);
  }

  async function handleSaveName(name) {
    resetMessages();
    const trimmed = name.trim();

    if (trimmed.length < 2 || trimmed.length > 100) {
      setError("Full name must be 2-100 characters");
      return;
    }

    setSaving(true);

    try {
      const data = await updateName(trimmed);
      applyUser(data.user);
      setEditing(false);
      setSuccess("Profile updated");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleEditPhoto() {
    resetMessages();
    if (!canEditPhoto) return;
    setCropper({ src: avatarSrc(displayAvatar), title: "Edit your photo" });
  }

  async function handleFileSelect(file) {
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
      const src = await readFile(file);
      setCropper({ src, title: "Crop your new photo" });
    } catch (err) {
      setError(err.message);
    }
  }

  function handleCancelCrop() {
    if (!saving) setCropper(null);
  }

  async function handleSaveCrop(area) {
    if (!cropper || !area) return;

    resetMessages();
    setSaving(true);

    try {
      const blob = await getCroppedImage(cropper.src, area);
      const data = await uploadAvatar(blob);
      applyUser(data.user);
      setPendingAvatar(undefined);
      setSuccess("Photo saved");
    } catch (err) {
      setError(err.message);
    } finally {
      setCropper(null);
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
    if (!hasPending) return;

    resetMessages();
    setSaving(true);

    try {
      const data = await (pendingAvatar ? setPresetAvatar(pendingAvatar) : removeAvatar());
      applyUser(data.user);
      setPendingAvatar(undefined);
      setSuccess("Photo saved");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Container className="py-8 sm:py-12 max-sm:px-8! max-sm:pt-10! max-sm:pb-16!">
      <div className="flex flex-col gap-10 sm:gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold text-slate-900">My Profile</h1>
          </div>
        </div>

        {error && <Alert>{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}

        <ProfileHeader
          profile={profile}
          avatar={displayAvatar}
          editing={editing}
          saving={saving}
          canEditPhoto={canEditPhoto}
          onStartEdit={handleStartEdit}
          onSaveName={handleSaveName}
          onCancelEdit={handleCancelEdit}
          onEditPhoto={handleEditPhoto}
        />

        <div className="grid gap-10 sm:gap-4 lg:grid-cols-2">
          <AccountDetails email={profile.email} id={profile.id} onError={setError} />

          <AvatarPicker
            selected={displayAvatar}
            saving={saving}
            hasPending={hasPending}
            onPick={handlePickPreset}
            onBrowse={resetMessages}
            onFileSelect={handleFileSelect}
            onReset={handleResetPhoto}
            onDiscard={handleDiscardPhoto}
            onSave={handleSavePending}
          />
        </div>

        <ProfileStats played={profile.games_played ?? 0} won={profile.games_won ?? 0} />
      </div>

      {cropper && (
        <CropModal
          src={cropper.src}
          title={cropper.title}
          saving={saving}
          onCancel={handleCancelCrop}
          onSave={handleSaveCrop}
        />
      )}
    </Container>
  );
}
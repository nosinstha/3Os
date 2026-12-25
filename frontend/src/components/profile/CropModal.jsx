import { useCallback, useState } from "react";
import Cropper from "react-easy-crop";

export default function CropModal({ src, title, saving, onCancel, onSave }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState(null);

  const onCropComplete = useCallback((_, areaPixels) => {
    setCroppedArea(areaPixels);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xl dark:border-white/15 dark:bg-black">
        <h2 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white">{title}</h2>

        <p className="mt-1 text-sm text-slate-600 dark:text-white/70">
          Drag to move the image and use the slider to zoom.
        </p>

        <div className="relative mt-4 h-[min(26rem,50vh)] overflow-hidden rounded-xl">
          <img
            src={src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl"
          />

          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            style={{
              containerStyle: { backgroundColor: "transparent" },
              cropAreaStyle: {
                border: "2px solid rgba(255,255,255,0.9)",
                boxShadow: "0 0 0 9999px rgba(0,0,0,0.3)",
              },
            }}
          />
        </div>

        <label className="mt-4 block text-sm font-medium text-slate-900 dark:text-white">
          Zoom
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="mt-2 w-full accent-brand-500"
          />
        </label>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 dark:border-white/30 dark:text-white dark:hover:bg-white/10"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onSave(croppedArea)}
            disabled={saving || !croppedArea}
            className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
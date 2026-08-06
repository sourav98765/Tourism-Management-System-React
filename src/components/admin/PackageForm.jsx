import { FileUp, Link2, Save, Unplug, UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { categories } from "../../data/demoData";
import { uploadBrochureToDrive } from "../../services/driveService";
import { savePackage } from "../../services/packageService";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";

const emptyPackage = {
  name: "",
  destination: "",
  category: "Beach",
  days: 3,
  price: 0,
  rating: 4.5,
  seats: 10,
  active: true,
  blurb: "",
  itinerary: [],
  brochureUrl: "",
  brochureFileId: ""
};

export function PackageForm({ open, packageItem, onClose }) {
  const { driveAccessToken, connectDrive } = useAuth();
  const { notify } = useToast();
  const [form, setForm] = useState(emptyPackage);
  const [itineraryText, setItineraryText] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const next = packageItem || emptyPackage;
    setForm({ ...emptyPackage, ...next });
    setItineraryText((next.itinerary || []).join("\n"));
    setFile(null);
    setError("");
  }, [packageItem, open]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleDriveConnect = async () => {
    setUploading(true);
    setError("");
    try {
      await connectDrive();
      notify("Google Drive connected.");
    } catch (driveError) {
      setError(driveError.message);
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Choose a brochure file first.");
      return;
    }

    setUploading(true);
    setError("");
    try {
      const uploaded = await uploadBrochureToDrive({ file, accessToken: driveAccessToken });
      setForm((current) => ({
        ...current,
        brochureUrl: uploaded.webViewLink || uploaded.webContentLink || "",
        brochureFileId: uploaded.id
      }));
      setFile(null);
      notify("Brochure uploaded to Google Drive.");
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const itinerary = itineraryText
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      if (!itinerary.length) throw new Error("Add at least one itinerary step.");

      await savePackage({ ...form, itinerary });
      notify(packageItem ? "Package updated." : "Package created.");
      onClose();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={packageItem ? "Edit tour package" : "Create tour package"} size="xl">
      <form onSubmit={handleSubmit} className="p-5 sm:p-7">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className="form-label">Package name</span>
            <input required value={form.name} onChange={(event) => update("name", event.target.value)} className="form-input" placeholder="Cox's Bazar Beach Escape" />
          </label>

          <label className="block">
            <span className="form-label">Destination</span>
            <input required value={form.destination} onChange={(event) => update("destination", event.target.value)} className="form-input" placeholder="Cox's Bazar" />
          </label>

          <label className="block">
            <span className="form-label">Category</span>
            <select value={form.category} onChange={(event) => update("category", event.target.value)} className="form-input">
              {categories.filter((item) => item !== "All").map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="form-label">Duration (days)</span>
            <input required type="number" min="1" value={form.days} onChange={(event) => update("days", event.target.value)} className="form-input" />
          </label>

          <label className="block">
            <span className="form-label">Price per traveler (BDT)</span>
            <input required type="number" min="0" value={form.price} onChange={(event) => update("price", event.target.value)} className="form-input" />
          </label>

          <label className="block">
            <span className="form-label">Rating</span>
            <input required type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(event) => update("rating", event.target.value)} className="form-input" />
          </label>

          <label className="block">
            <span className="form-label">Available seats</span>
            <input required type="number" min="0" value={form.seats} onChange={(event) => update("seats", event.target.value)} className="form-input" />
          </label>

          <label className="block md:col-span-2">
            <span className="form-label">Description</span>
            <textarea required rows="4" value={form.blurb} onChange={(event) => update("blurb", event.target.value)} className="form-input resize-none" placeholder="Describe the tour experience." />
          </label>

          <label className="block md:col-span-2">
            <span className="form-label">Itinerary — one step per line</span>
            <textarea required rows="6" value={itineraryText} onChange={(event) => setItineraryText(event.target.value)} className="form-input resize-none font-mono text-sm" placeholder={"Arrival and hotel check-in\nGuided destination tour\nDeparture"} />
          </label>
        </div>

        <div className="mt-6 rounded-3xl border border-line bg-teal-soft/35 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 font-extrabold text-ink">
                <UploadCloud className="h-5 w-5 text-teal" /> Google Drive brochure
              </div>
              <p className="mt-1 text-sm leading-6 text-sage">Upload a PDF or document. Its public Drive link will be stored with the package in Firestore.</p>
            </div>
            {driveAccessToken ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
                <Link2 className="h-4 w-4" /> Drive connected
              </span>
            ) : (
              <Button type="button" variant="outline" icon={Unplug} onClick={handleDriveConnect} loading={uploading}>
                Connect Drive
              </Button>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="file"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="block min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm text-sage file:mr-3 file:rounded-lg file:border-0 file:bg-teal-soft file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-teal"
            />
            <Button type="button" icon={FileUp} onClick={handleUpload} loading={uploading} disabled={!driveAccessToken || !file}>
              Upload brochure
            </Button>
          </div>

          {form.brochureUrl ? (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-white p-3 text-sm">
              <span className="font-semibold text-emerald-700">Brochure linked</span>
              <a href={form.brochureUrl} target="_blank" rel="noreferrer" className="min-w-0 truncate text-teal underline">
                {form.brochureUrl}
              </a>
            </div>
          ) : null}
        </div>

        <label className="mt-5 flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
          <input type="checkbox" checked={form.active} onChange={(event) => update("active", event.target.checked)} className="h-4 w-4 accent-teal" />
          <span>
            <span className="block text-sm font-bold text-ink">Package is active</span>
            <span className="block text-xs text-sage">Inactive packages stay in Firestore but are hidden from customers.</span>
          </span>
        </label>

        {error ? <p className="mt-5 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="coral" icon={Save} loading={saving}>
            {packageItem ? "Save changes" : "Create package"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

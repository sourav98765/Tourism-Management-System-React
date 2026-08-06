import { CalendarDays, FileText, HelpCircle, MapPinned, Send, Star, TicketCheck, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { createBooking } from "../../services/bookingService";
import { createEnquiry } from "../../services/enquiryService";
import { formatCurrency } from "../../utils/formatters";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";

export function PackageModal({ packageItem, onClose, onOpenAuth }) {
  const { user, firebaseReady } = useAuth();
  const { notify } = useToast();
  const [tab, setTab] = useState("book");
  const [date, setDate] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const minimumDate = useMemo(() => {
    const localDate = new Date();
    localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
    return localDate.toISOString().split("T")[0];
  }, []);

  if (!packageItem) return null;

  const requestAuthentication = () => {
    onClose();
    onOpenAuth();
  };

  const handleBooking = async (event) => {
    event.preventDefault();
    if (!user) {
      requestAuthentication();
      return;
    }

    setLoading(true);
    setError("");
    try {
      await createBooking({ user, packageItem, date, travelers });
      notify("Booking request submitted.");
      onClose();
    } catch (bookingError) {
      setError(bookingError.message);
      setLoading(false);
    }
  };

  const handleEnquiry = async (event) => {
    event.preventDefault();
    if (!user) {
      requestAuthentication();
      return;
    }

    setLoading(true);
    setError("");
    try {
      await createEnquiry({ user, packageItem, message });
      notify("Your enquiry was sent.");
      onClose();
    } catch (enquiryError) {
      setError(enquiryError.message);
      setLoading(false);
    }
  };

  return (
    <Modal open={Boolean(packageItem)} onClose={onClose} title={packageItem.name} size="lg">
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="border-b border-line bg-teal-deep p-6 text-white md:border-b-0 md:border-r md:p-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold">
            <MapPinned className="h-4 w-4" /> {packageItem.destination}
          </span>
          <p className="mt-5 text-sm leading-6 text-white/75">{packageItem.blurb}</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 p-3">
              <CalendarDays className="h-5 w-5 text-gold" />
              <p className="mt-2 text-xs text-white/65">Duration</p>
              <p className="font-bold">{packageItem.days} days</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <UsersRound className="h-5 w-5 text-gold" />
              <p className="mt-2 text-xs text-white/65">Available</p>
              <p className="font-bold">{packageItem.seats} seats</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <Star className="h-5 w-5 fill-gold text-gold" />
              <p className="mt-2 text-xs text-white/65">Rating</p>
              <p className="font-bold">{Number(packageItem.rating || 0).toFixed(1)} / 5</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <TicketCheck className="h-5 w-5 text-gold" />
              <p className="mt-2 text-xs text-white/65">Price</p>
              <p className="font-bold">{formatCurrency(packageItem.price)}</p>
            </div>
          </div>

          <h3 className="mt-7 text-sm font-extrabold uppercase tracking-[0.18em] text-white/60">Itinerary</h3>
          <ol className="mt-4 space-y-3">
            {(packageItem.itinerary || []).map((item, index) => (
              <li key={`${item}-${index}`} className="flex gap-3 text-sm leading-5 text-white/85">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-coral text-xs font-bold text-white">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>

          {packageItem.brochureUrl ? (
            <a
              href={packageItem.brochureUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-bold transition hover:bg-white/10"
            >
              <FileText className="h-4 w-4" /> Open brochure
            </a>
          ) : null}
        </div>

        <div className="p-5 sm:p-7">
          <div className="mb-6 grid grid-cols-2 rounded-2xl bg-teal-soft/55 p-1">
            <button
              type="button"
              onClick={() => {
                setTab("book");
                setError("");
              }}
              className={`rounded-xl px-3 py-2.5 text-sm font-bold ${tab === "book" ? "bg-white text-teal shadow-sm" : "text-sage"}`}
            >
              Book this trip
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("enquire");
                setError("");
              }}
              className={`rounded-xl px-3 py-2.5 text-sm font-bold ${tab === "enquire" ? "bg-white text-teal shadow-sm" : "text-sage"}`}
            >
              Ask a question
            </button>
          </div>

          {!firebaseReady ? (
            <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-sm leading-5 text-amber-800">
              Package browsing is in demo mode. Add Firebase configuration to submit bookings and enquiries.
            </p>
          ) : null}

          {tab === "book" ? (
            <form onSubmit={handleBooking} className="space-y-4">
              <div>
                <p className="text-sm font-bold text-ink">Booking details</p>
                <p className="mt-1 text-sm text-sage">The administrator will confirm availability and issue your ticket.</p>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Preferred travel date</span>
                <input
                  required
                  type="date"
                  min={minimumDate}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="form-input"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Number of travelers</span>
                <input
                  required
                  type="number"
                  min="1"
                  max={Math.max(1, Number(packageItem.seats || 1))}
                  value={travelers}
                  onChange={(event) => setTravelers(event.target.value)}
                  className="form-input"
                />
              </label>
              <div className="rounded-2xl bg-teal-soft/50 p-4 text-sm">
                <div className="flex justify-between text-sage">
                  <span>Price per traveler</span>
                  <span>{formatCurrency(packageItem.price)}</span>
                </div>
                <div className="mt-2 flex justify-between text-base font-extrabold text-teal">
                  <span>Estimated total</span>
                  <span>{formatCurrency(Number(packageItem.price) * Number(travelers || 0))}</span>
                </div>
              </div>
              {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
              <Button
                type="submit"
                variant="coral"
                icon={TicketCheck}
                loading={loading}
                disabled={!firebaseReady}
                className="w-full"
              >
                {user ? "Submit booking request" : "Sign in to book"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleEnquiry} className="space-y-4">
              <div>
                <p className="text-sm font-bold text-ink">Ask about this package</p>
                <p className="mt-1 text-sm text-sage">Your question will appear in the admin enquiry inbox.</p>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Your message</span>
                <textarea
                  required
                  rows="7"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="form-input resize-none"
                  placeholder="Example: Is private transport available for this tour?"
                />
              </label>
              {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
              <Button
                type="submit"
                icon={user ? Send : HelpCircle}
                loading={loading}
                disabled={!firebaseReady}
                className="w-full"
              >
                {user ? "Send enquiry" : "Sign in to enquire"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </Modal>
  );
}

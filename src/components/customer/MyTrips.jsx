import { CheckCircle2, CircleDashed, Clock3, MessageSquareText, TicketCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useUserBookings } from "../../hooks/useUserBookings";
import { useUserEnquiries } from "../../hooks/useUserEnquiries";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { EmptyState } from "../common/EmptyState";
import { LoadingState } from "../common/LoadingState";

const statusStyles = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-blue-100 text-blue-800",
  "Ticket Issued": "bg-emerald-100 text-emerald-800",
  Completed: "bg-teal-soft text-teal-deep",
  Cancelled: "bg-red-100 text-red-800"
};

const statusIcons = {
  Pending: Clock3,
  Confirmed: CheckCircle2,
  "Ticket Issued": TicketCheck,
  Completed: CheckCircle2,
  Cancelled: CircleDashed
};

export function MyTrips() {
  const { user } = useAuth();
  const { bookings, loading: bookingsLoading } = useUserBookings(user?.uid);
  const { enquiries, loading: enquiriesLoading } = useUserEnquiries(user?.uid);

  if (bookingsLoading || enquiriesLoading) return <LoadingState label="Loading your travel activity" />;

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral">Bookings</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">Your trip requests</h2>
          </div>
          <span className="rounded-full bg-teal-soft px-3 py-1 text-xs font-bold text-teal">{bookings.length} total</span>
        </div>

        {bookings.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {bookings.map((booking) => {
              const StatusIcon = statusIcons[booking.status] || CircleDashed;
              return (
                <article key={booking.id} className="rounded-3xl border border-line bg-cream p-5 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-sage">{booking.packageSnapshot?.destination}</p>
                      <h3 className="mt-1 text-lg font-extrabold text-ink">{booking.packageSnapshot?.name || "Tour package"}</h3>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[booking.status] || "bg-gray-100 text-gray-700"}`}>
                      <StatusIcon className="h-3.5 w-3.5" /> {booking.status}
                    </span>
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-teal-soft/40 p-3 text-xs">
                    <div>
                      <p className="text-sage">Travel date</p>
                      <p className="mt-1 font-bold text-ink">{formatDate(booking.date)}</p>
                    </div>
                    <div>
                      <p className="text-sage">Travelers</p>
                      <p className="mt-1 font-bold text-ink">{booking.travelers}</p>
                    </div>
                    <div>
                      <p className="text-sage">Total</p>
                      <p className="mt-1 font-bold text-ink">
                        {formatCurrency(Number(booking.packageSnapshot?.price || 0) * Number(booking.travelers || 0))}
                      </p>
                    </div>
                  </div>
                  {booking.code ? (
                    <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
                      <TicketCheck className="h-5 w-5" />
                      <div>
                        <p className="text-xs font-semibold">Ticket code</p>
                        <p className="font-mono text-sm font-extrabold tracking-wider">{booking.code}</p>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No booking requests yet" message="Choose a package and submit your preferred date to start planning your trip." />
        )}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral">Enquiries</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">Questions you sent</h2>
          </div>
          <span className="rounded-full bg-teal-soft px-3 py-1 text-xs font-bold text-teal">{enquiries.length} total</span>
        </div>

        {enquiries.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {enquiries.map((enquiry) => (
              <article key={enquiry.id} className="rounded-3xl border border-line bg-cream p-5">
                <div className="flex items-center justify-between gap-3">
                  <MessageSquareText className="h-5 w-5 text-teal" />
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${enquiry.resolved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {enquiry.resolved ? "Resolved" : "Awaiting response"}
                  </span>
                </div>
                <h3 className="mt-4 font-extrabold text-ink">{enquiry.packageName}</h3>
                <p className="mt-2 text-sm leading-6 text-sage">{enquiry.message}</p>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No enquiries yet" message="Open any package and use the enquiry tab to ask the tourism team a question." />
        )}
      </section>
    </div>
  );
}

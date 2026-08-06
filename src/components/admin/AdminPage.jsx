import {
  ArchiveRestore,
  CalendarCheck2,
  CheckCircle2,
  CircleDollarSign,
  DatabaseZap,
  FileQuestion,
  FolderUp,
  LayoutDashboard,
  MessageSquareText,
  PackagePlus,
  Pencil,
  ShieldAlert,
  TicketCheck,
  Trash2,
  XCircle
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { usePackages } from "../../hooks/usePackages";
import { advanceBookingStatus, cancelBooking, subscribeToAllBookings } from "../../services/bookingService";
import { setEnquiryResolved, subscribeToAllEnquiries } from "../../services/enquiryService";
import { removePackage, seedDemoPackages, togglePackageActive } from "../../services/packageService";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { Button } from "../common/Button";
import { EmptyState } from "../common/EmptyState";
import { LoadingState } from "../common/LoadingState";
import { PackageForm } from "./PackageForm";
import { StatCard } from "./StatCard";

const tabs = [
  ["overview", "Overview", LayoutDashboard],
  ["packages", "Packages", PackagePlus],
  ["bookings", "Bookings", TicketCheck],
  ["enquiries", "Enquiries", MessageSquareText]
];

const statusStyles = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-blue-100 text-blue-800",
  "Ticket Issued": "bg-emerald-100 text-emerald-800",
  Completed: "bg-teal-soft text-teal-deep",
  Cancelled: "bg-red-100 text-red-800"
};

export function AdminPage({ onOpenAuth }) {
  const { user, profile, loading: authLoading, isAdmin, firebaseReady } = useAuth();
  const { notify } = useToast();
  const { packages, loading: packagesLoading, error: packageError } = usePackages();
  const [bookings, setBookings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [tab, setTab] = useState("overview");
  const [formOpen, setFormOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [workingId, setWorkingId] = useState("");

  useEffect(() => {
    if (!isAdmin || !firebaseReady) {
      setDataLoading(false);
      return undefined;
    }

    setDataLoading(true);
    let bookingLoaded = false;
    let enquiryLoaded = false;
    const finish = () => {
      if (bookingLoaded && enquiryLoaded) setDataLoading(false);
    };

    const unsubscribeBookings = subscribeToAllBookings(
      (items) => {
        bookingsLoaded(items);
      },
      (error) => {
        notify(error.message, "error");
        bookingLoaded = true;
        finish();
      }
    );

    function bookingsLoaded(items) {
      setBookings(items);
      bookingLoaded = true;
      finish();
    }

    const unsubscribeEnquiries = subscribeToAllEnquiries(
      (items) => {
        setEnquiries(items);
        enquiryLoaded = true;
        finish();
      },
      (error) => {
        notify(error.message, "error");
        enquiryLoaded = true;
        finish();
      }
    );

    return () => {
      unsubscribeBookings();
      unsubscribeEnquiries();
    };
  }, [isAdmin, firebaseReady, notify]);

  const stats = useMemo(() => {
    const activePackages = packages.filter((item) => item.active !== false).length;
    const pendingBookings = bookings.filter((item) => item.status === "Pending").length;
    const unresolvedEnquiries = enquiries.filter((item) => !item.resolved).length;
    const expectedRevenue = bookings
      .filter((item) => ["Confirmed", "Ticket Issued", "Completed"].includes(item.status))
      .reduce((sum, booking) => sum + Number(booking.packageSnapshot?.price || 0) * Number(booking.travelers || 0), 0);
    return { activePackages, pendingBookings, unresolvedEnquiries, expectedRevenue };
  }, [packages, bookings, enquiries]);

  const run = async (id, action, successMessage) => {
    setWorkingId(id);
    try {
      await action();
      notify(successMessage);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setWorkingId("");
    }
  };

  const handleDelete = (packageItem) => {
    const confirmed = window.confirm(`Permanently delete “${packageItem.name}”? Existing booking snapshots will remain.`);
    if (!confirmed) return;
    run(packageItem.id, () => removePackage(packageItem.id), "Package deleted.");
  };

  if (authLoading) return <main className="mx-auto max-w-7xl px-4 py-12"><LoadingState label="Checking admin access" /></main>;

  if (!firebaseReady) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Firebase configuration required"
          message="The admin dashboard uses Firebase Authentication and Cloud Firestore. Add the values from your Firebase web app to .env, restart Vite, then sign in with an admin account."
          action={<span className="inline-flex items-center gap-2 rounded-xl bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900"><DatabaseZap className="h-4 w-4" /> See README.md setup</span>}
        />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Admin sign-in required"
          message="Sign in first. The dashboard will open only when your Firestore user profile has role: admin."
          action={<Button onClick={onOpenAuth} icon={ShieldAlert}>Sign in</Button>}
        />
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          title="You do not have admin access"
          message={`The signed-in profile ${profile?.email || user.email} is a customer account. An existing administrator must update its users/${user.uid} document role to admin.`}
          action={<span className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700"><ShieldAlert className="h-4 w-4" /> Access denied</span>}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-coral">Administration</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-ink">Tourism operations dashboard</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-sage">Manage packages, approve bookings, issue ticket codes, and resolve customer enquiries.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {!packages.length && !packagesLoading ? (
            <Button
              variant="outline"
              icon={DatabaseZap}
              loading={workingId === "seed"}
              onClick={() => run("seed", seedDemoPackages, "Demo packages added to Firestore.")}
            >
              Seed starter packages
            </Button>
          ) : null}
          <Button
            variant="coral"
            icon={PackagePlus}
            onClick={() => {
              setEditingPackage(null);
              setFormOpen(true);
            }}
          >
            New package
          </Button>
        </div>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto rounded-2xl border border-line bg-cream p-1.5">
        {tabs.map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === value ? "bg-teal text-white shadow-sm" : "text-sage hover:bg-teal-soft/60 hover:text-teal"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {packageError ? <p className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700">{packageError}</p> : null}

      {tab === "overview" ? (
        <section className="mt-7 space-y-7">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Active packages" value={stats.activePackages} helper={`${packages.length} packages in Firestore`} icon={FolderUp} tone="teal" />
            <StatCard label="Pending bookings" value={stats.pendingBookings} helper={`${bookings.length} total booking requests`} icon={CalendarCheck2} tone="coral" />
            <StatCard label="Open enquiries" value={stats.unresolvedEnquiries} helper={`${enquiries.length} total customer questions`} icon={FileQuestion} tone="gold" />
            <StatCard label="Expected revenue" value={formatCurrency(stats.expectedRevenue)} helper="Confirmed, ticketed, and completed trips" icon={CircleDollarSign} tone="ink" />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-3xl border border-line bg-cream p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold text-ink">Latest bookings</h3>
                <Button variant="ghost" onClick={() => setTab("bookings")}>View all</Button>
              </div>
              <div className="mt-4 space-y-3">
                {bookings.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between gap-3 rounded-2xl bg-teal-soft/35 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{booking.name}</p>
                      <p className="truncate text-xs text-sage">{booking.packageSnapshot?.name}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[booking.status] || "bg-gray-100 text-gray-700"}`}>
                      {booking.status}
                    </span>
                  </div>
                ))}
                {!bookings.length ? <p className="py-8 text-center text-sm text-sage">No bookings yet.</p> : null}
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-cream p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold text-ink">Open enquiries</h3>
                <Button variant="ghost" onClick={() => setTab("enquiries")}>View all</Button>
              </div>
              <div className="mt-4 space-y-3">
                {enquiries.filter((item) => !item.resolved).slice(0, 5).map((enquiry) => (
                  <div key={enquiry.id} className="rounded-2xl bg-teal-soft/35 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-bold text-ink">{enquiry.name}</p>
                      <span className="shrink-0 text-xs font-semibold text-amber-700">Open</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-sage">{enquiry.packageName}: {enquiry.message}</p>
                  </div>
                ))}
                {!enquiries.some((item) => !item.resolved) ? <p className="py-8 text-center text-sm text-sage">No open enquiries.</p> : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {tab === "packages" ? (
        <section className="mt-7">
          {packagesLoading ? <LoadingState label="Loading packages" /> : null}
          {!packagesLoading && packages.length ? (
            <div className="overflow-hidden rounded-3xl border border-line bg-cream shadow-card">
              <div className="overflow-x-auto">
                <table className="min-w-[900px]">
                  <thead>
                    <tr>
                      <th>Package</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Seats</th>
                      <th>Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {packages.map((packageItem) => (
                      <tr key={packageItem.id}>
                        <td>
                          <p className="font-bold text-ink">{packageItem.name}</p>
                          <p className="mt-1 text-xs text-sage">{packageItem.destination} · {packageItem.days} days</p>
                        </td>
                        <td>{packageItem.category}</td>
                        <td className="font-semibold text-teal">{formatCurrency(packageItem.price)}</td>
                        <td>{packageItem.seats}</td>
                        <td>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${packageItem.active !== false ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-700"}`}>
                            {packageItem.active !== false ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPackage(packageItem);
                                setFormOpen(true);
                              }}
                              className="icon-button text-teal"
                              aria-label={`Edit ${packageItem.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={workingId === packageItem.id}
                              onClick={() => run(packageItem.id, () => togglePackageActive(packageItem.id, packageItem.active === false), `Package ${packageItem.active === false ? "activated" : "deactivated"}.`)}
                              className="icon-button text-amber-700"
                              aria-label={packageItem.active === false ? "Activate package" : "Deactivate package"}
                            >
                              <ArchiveRestore className="h-4 w-4" />
                            </button>
                            <button type="button" onClick={() => handleDelete(packageItem)} className="icon-button text-red-700" aria-label={`Delete ${packageItem.name}`}>
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
          {!packagesLoading && !packages.length ? (
            <EmptyState title="No packages in Firestore" message="Create a package manually or seed the starter tourism packages from the button above." />
          ) : null}
        </section>
      ) : null}

      {tab === "bookings" ? (
        <section className="mt-7">
          {dataLoading ? <LoadingState label="Loading bookings" /> : null}
          {!dataLoading && bookings.length ? (
            <div className="overflow-hidden rounded-3xl border border-line bg-cream shadow-card">
              <div className="overflow-x-auto">
                <table className="min-w-[1080px]">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Package</th>
                      <th>Travel date</th>
                      <th>Travelers</th>
                      <th>Status</th>
                      <th>Ticket</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          <p className="font-bold text-ink">{booking.name}</p>
                          <p className="mt-1 text-xs text-sage">{booking.email}</p>
                        </td>
                        <td>
                          <p className="font-semibold text-ink">{booking.packageSnapshot?.name}</p>
                          <p className="mt-1 text-xs text-sage">{booking.packageSnapshot?.destination}</p>
                        </td>
                        <td>{formatDate(booking.date)}</td>
                        <td>{booking.travelers}</td>
                        <td><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[booking.status] || "bg-gray-100 text-gray-700"}`}>{booking.status}</span></td>
                        <td className="font-mono text-xs font-bold text-teal">{booking.code || "—"}</td>
                        <td>
                          <div className="flex justify-end gap-2">
                            {!['Completed', 'Cancelled'].includes(booking.status) ? (
                              <Button
                                variant="outline"
                                loading={workingId === booking.id}
                                onClick={() => run(booking.id, async () => {
                                  const nextStatus = await advanceBookingStatus(booking);
                                  return nextStatus;
                                }, "Booking advanced to the next status.")}
                              >
                                Advance
                              </Button>
                            ) : null}
                            {!['Completed', 'Cancelled'].includes(booking.status) ? (
                              <button
                                type="button"
                                disabled={workingId === booking.id}
                                onClick={() => run(booking.id, () => cancelBooking(booking.id), "Booking cancelled.")}
                                className="icon-button text-red-700"
                                aria-label="Cancel booking"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
          {!dataLoading && !bookings.length ? <EmptyState title="No booking requests" message="Customer booking requests will appear here in real time." /> : null}
        </section>
      ) : null}

      {tab === "enquiries" ? (
        <section className="mt-7">
          {dataLoading ? <LoadingState label="Loading enquiries" /> : null}
          {!dataLoading && enquiries.length ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {enquiries.map((enquiry) => (
                <article key={enquiry.id} className="rounded-3xl border border-line bg-cream p-5 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-extrabold text-ink">{enquiry.name}</p>
                      <p className="mt-1 text-xs text-sage">{enquiry.email}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${enquiry.resolved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {enquiry.resolved ? "Resolved" : "Open"}
                    </span>
                  </div>
                  <p className="mt-4 text-xs font-bold uppercase tracking-[0.15em] text-coral">{enquiry.packageName}</p>
                  <p className="mt-2 text-sm leading-6 text-sage">{enquiry.message}</p>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="text-xs text-sage">Received {formatDate(enquiry.createdAt)}</span>
                    <Button
                      variant="outline"
                      icon={enquiry.resolved ? ArchiveRestore : CheckCircle2}
                      loading={workingId === enquiry.id}
                      onClick={() => run(enquiry.id, () => setEnquiryResolved(enquiry.id, !enquiry.resolved), enquiry.resolved ? "Enquiry reopened." : "Enquiry marked resolved.")}
                    >
                      {enquiry.resolved ? "Reopen" : "Resolve"}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
          {!dataLoading && !enquiries.length ? <EmptyState title="No enquiries" message="Questions sent from package pages will appear here." /> : null}
        </section>
      ) : null}

      <PackageForm
        open={formOpen}
        packageItem={editingPackage}
        onClose={() => {
          setFormOpen(false);
          setEditingPackage(null);
        }}
      />
    </main>
  );
}

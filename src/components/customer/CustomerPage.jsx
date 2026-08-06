import { AnimatePresence, motion } from "framer-motion";
import { Compass, Search, SlidersHorizontal, Sparkles, TicketCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { categories } from "../../data/demoData";
import { usePackages } from "../../hooks/usePackages";
import { Button } from "../common/Button";
import { EmptyState } from "../common/EmptyState";
import { LoadingState } from "../common/LoadingState";
import { MyTrips } from "./MyTrips";
import { PackageCard } from "./PackageCard";
import { PackageModal } from "./PackageModal";

export function CustomerPage({ onOpenAuth }) {
  const { user } = useAuth();
  const { packages, loading, error } = usePackages();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [section, setSection] = useState("explore");

  const filteredPackages = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return packages.filter((packageItem) => {
      const categoryMatch = category === "All" || packageItem.category === category;
      const searchMatch =
        !normalizedSearch ||
        packageItem.name.toLowerCase().includes(normalizedSearch) ||
        packageItem.destination.toLowerCase().includes(normalizedSearch);
      return categoryMatch && searchMatch && packageItem.active !== false;
    });
  }, [packages, search, category]);

  return (
    <main>
      <section className="relative overflow-hidden bg-teal-deep text-white">
        <div className="absolute inset-0 bg-hero-grid bg-[size:24px_24px] opacity-40" />
        <div className="absolute -right-24 top-8 h-80 w-80 rounded-full bg-coral/20 blur-3xl" />
        <div className="absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white/85">
              <Sparkles className="h-4 w-4 text-gold" /> Explore Bangladesh
            </span>
            <h2 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Where will your next <span className="text-gold">story</span> begin?
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/70 sm:text-lg">
              Compare curated tourism packages, review day-by-day itineraries, ask questions, and submit your booking request in minutes.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-10 grid gap-3 rounded-3xl border border-white/15 bg-white/10 p-3 shadow-float backdrop-blur-xl sm:grid-cols-[1fr_220px_auto]"
          >
            <label className="relative block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sage" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search destination or package"
                className="h-12 w-full rounded-2xl border-0 bg-cream pl-12 pr-4 text-sm font-medium text-ink outline-none ring-0 placeholder:text-sage/80"
              />
            </label>
            <label className="relative block">
              <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sage" />
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-12 w-full appearance-none rounded-2xl border-0 bg-cream pl-12 pr-4 text-sm font-semibold text-ink outline-none"
              >
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <Button variant="coral" icon={Compass} className="h-12 px-6" onClick={() => setSection("explore")}>
              Explore
            </Button>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-coral">Tour packages</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-ink">
              {section === "explore" ? "Find a trip that fits you" : "Your travel dashboard"}
            </h2>
          </div>
          <div className="flex rounded-2xl border border-line bg-cream p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setSection("explore")}
              className={`rounded-xl px-4 py-2 text-sm font-bold ${section === "explore" ? "bg-teal text-white" : "text-sage"}`}
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => (user ? setSection("trips") : onOpenAuth())}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${section === "trips" ? "bg-teal text-white" : "text-sage"}`}
            >
              <TicketCheck className="h-4 w-4" /> My trips
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {section === "trips" && user ? (
            <motion.div key="trips" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <MyTrips />
            </motion.div>
          ) : (
            <motion.div key="packages" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {loading ? <LoadingState label="Loading tour packages" /> : null}
              {error ? <p className="mb-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : null}
              {!loading && filteredPackages.length ? (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredPackages.map((packageItem) => (
                    <PackageCard key={packageItem.id} packageItem={packageItem} onView={setSelectedPackage} />
                  ))}
                </div>
              ) : null}
              {!loading && !filteredPackages.length ? (
                <EmptyState
                  title="No matching packages"
                  message="Try another destination, clear the search text, or select a different category."
                  action={
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearch("");
                        setCategory("All");
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <PackageModal packageItem={selectedPackage} onClose={() => setSelectedPackage(null)} onOpenAuth={onOpenAuth} />
    </main>
  );
}

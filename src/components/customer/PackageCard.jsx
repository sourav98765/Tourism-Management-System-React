import { motion } from "framer-motion";
import { ArrowRight, Binoculars, CalendarDays, FileText, MapPinned, Mountain, Palmtree, Star, UsersRound, Waves } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";
import { Button } from "../common/Button";

const categoryVisuals = {
  Beach: { icon: Waves, gradient: "from-cyan-500 via-sky-600 to-blue-800" },
  Wildlife: { icon: Binoculars, gradient: "from-emerald-500 via-green-700 to-teal-deep" },
  Hill: { icon: Mountain, gradient: "from-lime-500 via-emerald-700 to-teal-deep" },
  Adventure: { icon: Mountain, gradient: "from-orange-500 via-coral to-red-700" },
  Culture: { icon: Palmtree, gradient: "from-amber-400 via-gold to-orange-700" }
};

export function PackageCard({ packageItem, onView }) {
  const visual = categoryVisuals[packageItem.category] || categoryVisuals.Adventure;
  const Icon = visual.icon;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      className="group overflow-hidden rounded-3xl border border-line bg-cream shadow-card"
    >
      <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${visual.gradient} p-6 text-white`}>
        <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/20 bg-white/10" />
        <div className="absolute -bottom-16 -left-8 h-44 w-44 rounded-full border border-white/10 bg-black/10" />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
              <Icon className="h-4 w-4" /> {packageItem.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1.5 text-xs font-bold backdrop-blur-sm">
              <Star className="h-3.5 w-3.5 fill-current" /> {Number(packageItem.rating || 0).toFixed(1)}
            </span>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
              <MapPinned className="h-4 w-4" /> {packageItem.destination}
            </p>
            <h3 className="mt-2 text-xl font-extrabold leading-tight">{packageItem.name}</h3>
          </div>
        </div>
      </div>

      <div className="p-5">
        <p className="line-clamp-2 min-h-12 text-sm leading-6 text-sage">{packageItem.blurb}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-teal-soft/45 p-3 text-xs font-semibold text-teal-deep">
          <span className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" /> {packageItem.days} days
          </span>
          <span className="flex items-center justify-end gap-2">
            <UsersRound className="h-4 w-4" /> {packageItem.seats} seats
          </span>
        </div>

        {packageItem.brochureUrl ? (
          <a
            href={packageItem.brochureUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-coral hover:underline"
          >
            <FileText className="h-4 w-4" /> View Drive brochure
          </a>
        ) : null}

        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sage">From</p>
            <p className="mt-1 text-xl font-extrabold text-teal">{formatCurrency(packageItem.price)}</p>
          </div>
          <Button icon={ArrowRight} onClick={() => onView(packageItem)}>
            Details
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

import { motion } from "framer-motion";

export function StatCard({ label, value, icon: Icon, helper, tone = "teal" }) {
  const tones = {
    teal: "bg-teal text-white",
    coral: "bg-coral text-white",
    gold: "bg-gold text-white",
    ink: "bg-ink text-white"
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-line bg-cream p-5 shadow-card"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-sage">{label}</p>
          <p className="mt-2 text-3xl font-black tracking-tight text-ink">{value}</p>
          <p className="mt-2 text-xs leading-5 text-sage">{helper}</p>
        </div>
        <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tones[tone] || tones.teal}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </motion.article>
  );
}

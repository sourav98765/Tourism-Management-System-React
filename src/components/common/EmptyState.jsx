import { Compass } from "lucide-react";

export function EmptyState({ title, message, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-cream p-10 text-center">
      <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-teal-soft text-teal">
        <Compass className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-sage">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

import { LoaderCircle } from "lucide-react";

export function LoadingState({ label = "Loading" }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-3xl border border-line bg-cream p-10 text-sage">
      <LoaderCircle className="h-7 w-7 animate-spin text-teal" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

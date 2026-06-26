import { Disc3 } from "lucide-react";

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="aether-panel rounded-lg p-8 text-center">
      <Disc3 className="mx-auto h-9 w-9 text-cyan" />
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">{body}</p>
    </div>
  );
}

import { AssetItem } from '@/lib/types';

export function FileBadge({ item }: { item: AssetItem }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">{item.name}</span>
        <span className="rounded-full bg-white px-2 py-1 text-xs text-slate-500">{item.sizeLabel}</span>
      </div>
      <p className="mt-1 text-xs uppercase tracking-wide text-slate-400">{item.kind}</p>
    </div>
  );
}

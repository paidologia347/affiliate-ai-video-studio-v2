import { ProjectTemplate } from '@/lib/types';

export function TemplateCard({ template, onApply }: { template: ProjectTemplate; onApply: (template: ProjectTemplate) => void }) {
  return (
    <button
      type="button"
      onClick={() => onApply(template)}
      className="rounded-3xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">{template.title}</p>
          <p className="mt-1 text-xs text-slate-500">{template.niche}</p>
        </div>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">Template</span>
      </div>
      <p className="mt-3 text-sm text-slate-600">{template.angle}</p>
      <p className="mt-3 text-xs text-slate-500">Target: {template.targetAudience}</p>
    </button>
  );
}

import { Loader2 } from 'lucide-react';

export function LoadingState({
  title = 'Analyzing document content…',
  subtitle = 'Extracting grounded insights from the selected research paper.',
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center border border-slate-200 rounded-xl bg-white">
      <Loader2 className="w-6 h-6 text-indigo-700 animate-spin mb-3" aria-hidden="true" />
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-xs text-slate-500 max-w-md">{subtitle}</p>
    </div>
  );
}

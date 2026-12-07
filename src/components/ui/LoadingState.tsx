import { Loader2 } from 'lucide-react';

export function LoadingState({
  title = 'Analyzing document content…',
  subtitle = 'Extracting grounded insights from the selected research paper.',
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center border border-[#E2E8F0] dark:border-[#263244] rounded-xl bg-white dark:bg-[#111827]">
      <Loader2
        className="w-6 h-6 text-[#6366F1] dark:text-[#818CF8] animate-spin mb-3"
        aria-hidden="true"
      />
      <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{title}</p>
      <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] max-w-md">{subtitle}</p>
    </div>
  );
}

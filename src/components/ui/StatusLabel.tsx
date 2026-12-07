import { AlertCircle, CheckCircle2, Loader2, UploadCloud } from 'lucide-react';
import type { ProcessingStatus } from '../../types/research';

export function StatusLabel({ status }: { status: ProcessingStatus }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'processing') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F46E5] dark:text-[#818CF8]">
        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />
        Processing
      </span>
    );
  }
  if (status === 'uploading') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
        <UploadCloud className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Uploading
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Failed
    </span>
  );
}

import { AlertCircle, CheckCircle2, Loader2, UploadCloud } from 'lucide-react';
import type { ProcessingStatus } from '../../types/research';

export function StatusLabel({ status }: { status: ProcessingStatus }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'processing') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700">
        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />
        Processing
      </span>
    );
  }
  if (status === 'uploading') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
        <UploadCloud className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Uploading
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Failed
    </span>
  );
}

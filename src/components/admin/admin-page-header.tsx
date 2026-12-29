import type { ReactNode } from "react";

interface AdminPageHeaderProps {
  title: string;
  meta?: string;
  backSlot?: ReactNode;
  actions?: ReactNode;
}

export function AdminPageHeader({
  title,
  meta,
  backSlot,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        {backSlot && <div className="mb-1.5">{backSlot}</div>}
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          {title}
        </h1>
        {meta && (
          <p className="mt-1 text-xs font-medium text-muted">{meta}</p>
        )}
      </div>

      {actions && (
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

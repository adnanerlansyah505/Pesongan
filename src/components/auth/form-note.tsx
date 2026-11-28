import * as React from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FormNoteProps {
  title?: string;
  children: React.ReactNode;
  tone?: 'info' | 'warning';
  className?: string;
}

export function FormNote({ title, children, tone = 'info', className }: FormNoteProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border p-4',
        tone === 'warning' ? 'border-warning/40 bg-stale' : 'border-border bg-muted/50',
        className,
      )}
    >
      <Info className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="space-y-1 text-sm">
        {title ? <p className="font-semibold">{title}</p> : null}
        <p className="text-muted-foreground leading-relaxed">{children}</p>
      </div>
    </div>
  );
}

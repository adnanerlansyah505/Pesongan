import * as React from 'react';
import { cn } from '@/lib/utils';

interface AuthHeadingProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export function AuthHeading({ title, description, children, className }: AuthHeadingProps) {
  return (
    <div className={cn('mb-8 space-y-2', className)}>
      {children}
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {description ? (
        <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
      ) : null}
    </div>
  );
}

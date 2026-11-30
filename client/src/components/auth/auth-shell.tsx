// Route: /src/components/auth/auth-shell.tsx
// Scalvio Bangladesh
import type { ReactNode } from 'react';
import { ProfolioLogo } from '@/components/brand/profolio-logo';

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <ProfolioLogo variant="auth" />
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{title}</h1>
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="w-full max-w-md">{children}</div>
      <p className="mt-8 text-xs text-muted-foreground">Scalvio Bangladesh</p>
    </div>
  );
}

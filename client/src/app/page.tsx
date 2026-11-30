// Route: /
// Scalvio Bangladesh
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, FileText, Lock, Sparkles } from 'lucide-react';
import { getCurrentUser } from '@scalvio/auth/permissions';
import { SiteHeader } from '@/components/layout/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

async function AuthHeaderAndActions() {
  const user = await getCurrentUser();
  return <SiteHeader user={user} />;
}

async function HeroActions() {
  const user = await getCurrentUser();
  if (user) {
    return (
      <Button size="lg" className="rounded-2xl" render={<Link href="/dashboard" />}>
        Open Dashboard
        <ArrowRight data-icon="inline-end" />
      </Button>
    );
  }
  return (
    <>
      <Button size="lg" className="rounded-2xl" render={<Link href="/register" />}>
        Get started
        <ArrowRight data-icon="inline-end" />
      </Button>
      <Button variant="secondary" size="lg" className="rounded-2xl" render={<Link href="/login" />}>
        Log in
      </Button>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Suspense fallback={<SiteHeader user={null} />}>
        <AuthHeaderAndActions />
      </Suspense>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-16 px-4 py-16 sm:px-6 sm:py-24">
        <section className="flex max-w-2xl flex-col items-start gap-6">
          <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs font-medium">
            Portfolio &amp; Auto CV Creator
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Build your developer portfolio and CV in one clean workspace.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            Profolio pairs a fast Next.js frontend with a lightweight Express and Supabase
            authentication foundation—built for reliability, privacy, and instant publishing.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Suspense
              fallback={
                <Button size="lg" className="rounded-2xl" render={<Link href="/register" />}>
                  Get started
                  <ArrowRight data-icon="inline-end" />
                </Button>
              }
            >
              <HeroActions />
            </Suspense>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          <Card className="rounded-2xl border-border">
            <CardHeader>
              <Lock className="mb-2 size-5 text-primary" />
              <CardTitle className="text-base">Verified Identity</CardTitle>
              <CardDescription>
                Supabase SSR cookie sessions, email verification, and password recovery out of the box.
              </CardDescription>
            </CardHeader>
            <CardContent />
          </Card>

          <Card className="rounded-2xl border-border">
            <CardHeader>
              <FileText className="mb-2 size-5 text-primary" />
              <CardTitle className="text-base">Profile &amp; CV Ready</CardTitle>
              <CardDescription>
                Dedicated profile records, handle validation, and avatar storage backed by PostgreSQL RLS.
              </CardDescription>
            </CardHeader>
            <CardContent />
          </Card>

          <Card className="rounded-2xl border-border">
            <CardHeader>
              <Sparkles className="mb-2 size-5 text-primary" />
              <CardTitle className="text-base">Role-Based Control</CardTitle>
              <CardDescription>
                Server-enforced user, admin, and super_admin permissions with audit logging.
              </CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        Scalvio Bangladesh — Profolio
      </footer>
    </div>
  );
}

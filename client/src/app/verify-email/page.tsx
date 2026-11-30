// Route: /verify-email
// Scalvio Bangladesh
import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verify your email"
      description="Confirm your email address to unlock your portfolio dashboard."
    >
      <Card className="rounded-2xl border-border">
        <CardContent className="flex flex-col gap-4 pt-6">
          <Alert>
            <MailCheck />
            <AlertTitle>Check your inbox</AlertTitle>
            <AlertDescription>
              Open the verification link sent to your email address. Once verified, you can log in.
            </AlertDescription>
          </Alert>
          <Button className="w-full rounded-2xl" render={<Link href="/login" />}>
            Continue to Log in
          </Button>
        </CardContent>
      </Card>
    </AuthShell>
  );
}

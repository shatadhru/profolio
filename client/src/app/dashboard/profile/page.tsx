// Route: /dashboard/profile
// Scalvio Bangladesh
import { requireAuth } from '@scalvio/auth/permissions';
import { ProfileForm } from '@/components/dashboard/profile-form';

export default async function DashboardProfilePage() {
  const user = await requireAuth('/dashboard/profile');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Update how your portfolio profile appears to others.
        </p>
      </div>
      <ProfileForm profile={user.profile} />
    </div>
  );
}

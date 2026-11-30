// Route: /dashboard (loading)
// Scalvio Bangladesh
import { Spinner } from '@/components/ui/spinner';

export default function DashboardLoading() {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
      <Spinner />
      <span>Loading dashboard...</span>
    </div>
  );
}

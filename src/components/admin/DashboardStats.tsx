
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useDashboard } from '@/hooks/useDashboard';

interface DashboardCounts {
  services: number;
  jobs: number;
  team: number;
  bookings: number;
}

export function DashboardStats() {
  const { fetchDashboardCounts, isLoading } = useDashboard();
  const [counts, setCounts] = useState<DashboardCounts>({
    services: 0,
    jobs: 0,
    team: 0,
    bookings: 0
  });

  useEffect(() => {
    const loadCounts = async () => {
      const { data, error } = await fetchDashboardCounts();
      if (data && !error) {
        setCounts(data);
      }
    };

    loadCounts();
  }, [fetchDashboardCounts]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 w-full">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Services
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{isLoading ? "..." : counts.services}</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Job Positions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{isLoading ? "..." : counts.jobs}</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Team Members
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{isLoading ? "..." : counts.team}</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Consultation Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{isLoading ? "..." : counts.bookings}</div>
        </CardContent>
      </Card>
    </div>
  );
}

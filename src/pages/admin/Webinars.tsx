
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';

const AdminWebinars = () => {
  const [isLoading, setIsLoading] = useState(false);

  // Set document title
  useEffect(() => {
    document.title = "Manage Webinars | Tech Link Admin";
  }, []);

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Webinars</h1>
          <p className="text-muted-foreground">Manage your webinar events</p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Webinar
        </Button>
      </div>
      
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Webinars</CardTitle>
          <CardDescription>
            View and manage all your webinar events
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center py-8 text-muted-foreground">
            Webinar management functionality coming soon.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminWebinars;

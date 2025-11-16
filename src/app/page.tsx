'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Activity, FileJson, GitMerge, Syringe } from 'lucide-react';
import { DashboardChart } from '@/components/dashboard-chart';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { terminologyData } from '@/lib/terminology-data';
import { useUser } from '@/firebase';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Get the 3 most recent items from the new data
const recentActivity = terminologyData.slice(0, 3);

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/signin');
    }
  }, [user, isUserLoading, router]);
  
  const namasteCount = terminologyData.filter(
    (t) => t.system === 'NAMASTE' || t.system === 'Ayurveda' || t.system === 'Siddha' || t.system === 'Unani'
  ).length;
  const icd11MappingCount = terminologyData.filter(
    (t) => t.icd11TmCode && t.icd11TmCode !== 'N/A'
  ).length;

  if (isUserLoading || !user) {
    return (
      <div className="flex justify-center items-center h-full">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">NAMASTE Codes</CardTitle>
            <Syringe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{namasteCount}</div>
            <p className="text-xs text-muted-foreground">
              Standardized ASU terms ingested
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              ICD-11 Mappings
            </CardTitle>
            <GitMerge className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{icd11MappingCount}</div>
            <p className="text-xs text-muted-foreground">
              Available mappings in the dataset
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              FHIR Resources
            </CardTitle>
            <FileJson className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{terminologyData.length}</div>
            <p className="text-xs text-muted-foreground">
              Total conditions loaded
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Status</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center gap-2">
              <span>Operational</span>
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Data loaded from local bundles
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DashboardChart />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Showing latest entries from the loaded data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivity.map((item, index) => (
              <div className="flex items-start gap-4" key={item.id}>
                <Avatar className="h-9 w-9">
                   <AvatarImage src={`https://picsum.photos/seed/activity-${item.id}/40/40`} alt="Avatar" data-ai-hint={'system icon'} />
                  <AvatarFallback>{item.system.substring(0,2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="grid gap-1">
                  <p className="text-sm font-medium leading-none">
                    {item.namasteTerm}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Added to terminology database.
                  </p>
                </div>
                <time className="ml-auto text-xs text-muted-foreground">
                  {index+1}d ago
                </time>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDashboardStats } from "@/hooks/useMockData";
import { formatRupiah } from "@/lib/mockData";
import { CreditCard, Clock, CalendarDays } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

export default function Overview() {
  const { data, isLoading } = useDashboardStats();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Overview</h2>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium text-muted-foreground">Total Pemasukan</CardTitle>
            <CreditCard className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-32" /> : (
              <p className="text-2xl font-bold text-foreground">{formatRupiah(data?.totalIncome ?? 0)}</p>
            )}
            <p className="text-sm text-muted-foreground mt-1">Bulan ini (verified)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium text-muted-foreground">Menunggu Verifikasi</CardTitle>
            <Clock className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <p className="text-2xl font-bold text-foreground">{data?.pendingCount ?? 0}</p>
            )}
            <p className="text-sm text-muted-foreground mt-1">Pembayaran pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium text-muted-foreground">Sesi Hari Ini</CardTitle>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <p className="text-2xl font-bold text-foreground">{data?.todaySessionsCount ?? 0}</p>
            )}
            <p className="text-sm text-muted-foreground mt-1">Jadwal hari ini</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Jadwal Hari Ini</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : data?.todaySessions && data.todaySessions.length > 0 ? (
            <div className="space-y-3">
              {data.todaySessions.map((session) => (
                <div key={session.id} className="flex items-start gap-4 rounded-lg border border-border p-4">
                  <div className="flex flex-col items-center text-sm font-mono text-muted-foreground">
                    <span>{format(new Date(session.start_time), "HH:mm")}</span>
                    <span className="text-xs">—</span>
                    <span>{format(new Date(session.end_time), "HH:mm")}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground">{session.student?.name ?? "—"}</p>
                    <p className="text-sm text-muted-foreground truncate">{session.student?.pickup_address ?? "—"}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">Tidak ada jadwal hari ini.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

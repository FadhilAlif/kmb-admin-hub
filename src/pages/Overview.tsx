import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import {
  useDashboardStats,
  useMonthlyRevenue,
  useDailyRevenue,
  useBookingsByPackage,
  useBookingStatusDistribution,
  useWeeklySessionStats,
  useStudentGrowth,
  useCarTypeDistribution,
} from "@/hooks/useMockData";
import { formatRupiah } from "@/lib/mockData";
import { CreditCard, Clock, CalendarDays } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, Cell,
  AreaChart, Area,
} from "recharts";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CHART_COLORS = [
  "hsl(220, 60%, 50%)",
  "hsl(145, 60%, 40%)",
  "hsl(35, 90%, 55%)",
  "hsl(0, 70%, 55%)",
  "hsl(280, 50%, 55%)",
  "hsl(190, 70%, 45%)",
];

const revenueConfig: ChartConfig = {
  total: { label: "Pemasukan", color: "hsl(220, 60%, 50%)" },
};

const sessionConfig: ChartConfig = {
  completed: { label: "Selesai", color: "hsl(145, 60%, 40%)" },
  scheduled: { label: "Terjadwal", color: "hsl(220, 60%, 50%)" },
  canceled: { label: "Dibatalkan", color: "hsl(0, 70%, 55%)" },
};

const growthConfig: ChartConfig = {
  count: { label: "Murid Baru", color: "hsl(220, 60%, 50%)" },
};

export default function Overview() {
  const [revenueView, setRevenueView] = useState<"monthly" | "daily">("monthly");
  const { data, isLoading } = useDashboardStats();
  const { data: revenue, isLoading: revLoading } = useMonthlyRevenue();
  const { data: dailyRevenue, isLoading: dailyRevLoading } = useDailyRevenue();
  const { data: byPackage, isLoading: pkgLoading } = useBookingsByPackage();
  const { data: statusDist, isLoading: statusLoading } = useBookingStatusDistribution();
  const { data: weeklyStats, isLoading: weeklyLoading } = useWeeklySessionStats();
  const { data: growth, isLoading: growthLoading } = useStudentGrowth();
  const { data: carType, isLoading: carLoading } = useCarTypeDistribution();

  const renderSkeleton = () => <Skeleton className="h-[250px] w-full" />;

  const isRevChartLoading = revenueView === "monthly" ? revLoading : dailyRevLoading;
  const revChartData = revenueView === "monthly" ? revenue : dailyRevenue;
  const revDataKey = revenueView === "monthly" ? "month" : "day";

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

      {/* Today's Schedule - moved above charts */}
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

      {/* Row 1: Revenue Bar Chart + Package Pie Chart */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Pemasukan</CardTitle>
            <Tabs value={revenueView} onValueChange={(v) => setRevenueView(v as "monthly" | "daily")}>
              <TabsList className="h-8">
                <TabsTrigger value="monthly" className="text-xs px-3 h-7">Bulanan</TabsTrigger>
                <TabsTrigger value="daily" className="text-xs px-3 h-7">Harian</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            {isRevChartLoading ? renderSkeleton() : (
              <ChartContainer config={revenueConfig} className="aspect-[4/3] w-full">
                <BarChart data={revChartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey={revDataKey} className="text-xs" tick={{ fontSize: revenueView === "daily" ? 10 : 12 }} angle={revenueView === "daily" ? -45 : 0} textAnchor={revenueView === "daily" ? "end" : "middle"} height={revenueView === "daily" ? 50 : 30} />
                  <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}jt`} className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent formatter={(value) => formatRupiah(value as number)} />} />
                  <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Distribusi Paket</CardTitle>
          </CardHeader>
          <CardContent>
            {pkgLoading ? renderSkeleton() : (
              <ChartContainer config={{}} className="aspect-[4/3] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie data={byPackage} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="70%" label={({ name, percent }) => `${name?.toString().split(" ").pop()} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={12}>
                    {byPackage?.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Status Donut + Weekly Sessions Bar */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Status Booking</CardTitle>
          </CardHeader>
          <CardContent>
            {statusLoading ? renderSkeleton() : (
              <ChartContainer config={{}} className="aspect-[4/3] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie data={statusDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius="40%" outerRadius="70%" label={({ name, value }) => `${name} (${value})`} fontSize={12}>
                    {statusDist?.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sesi per Minggu</CardTitle>
          </CardHeader>
          <CardContent>
            {weeklyLoading ? renderSkeleton() : (
              <ChartContainer config={sessionConfig} className="aspect-[4/3] w-full">
                <BarChart data={weeklyStats} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="week" className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="completed" fill="var(--color-completed)" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="scheduled" fill="var(--color-scheduled)" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="canceled" fill="var(--color-canceled)" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Student Growth + Car Type */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pertumbuhan Murid Baru</CardTitle>
          </CardHeader>
          <CardContent>
            {growthLoading ? renderSkeleton() : (
              <ChartContainer config={growthConfig} className="aspect-[4/3] w-full">
                <AreaChart data={growth} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="count" fill="var(--color-count)" fillOpacity={0.3} stroke="var(--color-count)" strokeWidth={2} />
                </AreaChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tipe Mobil</CardTitle>
          </CardHeader>
          <CardContent>
            {carLoading ? renderSkeleton() : (
              <ChartContainer config={{}} className="aspect-[4/3] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie data={carType} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius="40%" outerRadius="70%" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} fontSize={12}>
                    {carType?.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

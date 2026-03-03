import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  useDashboardStats,
  useMonthlyRevenue,
  useDailyRevenue,
  useBookingsByPackage,
  useBookingStatusDistribution,
  useWeeklySessionStats,
  useStudentGrowth,
  useCarTypeDistribution,
} from "@/hooks/useSupabaseData";
import { formatRupiah } from "@/lib/mockData";
import {
  CreditCard,
  Clock,
  CalendarDays,
  Download,
  CalendarIcon,
  FileText,
  FileSpreadsheet,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  downloadDashboardPDF,
  downloadDashboardExcel,
} from "@/lib/exportDashboard";

const CHART_COLORS = [
  "hsl(174, 55%, 32%)",
  "hsl(155, 50%, 42%)",
  "hsl(195, 60%, 48%)",
  "hsl(35, 85%, 55%)",
  "hsl(0, 65%, 52%)",
  "hsl(270, 45%, 55%)",
];

const revenueConfig: ChartConfig = {
  total: { label: "Pemasukan", color: "hsl(174, 55%, 32%)" },
};

const sessionConfig: ChartConfig = {
  completed: { label: "Selesai", color: "hsl(155, 50%, 42%)" },
  scheduled: { label: "Terjadwal", color: "hsl(195, 60%, 48%)" },
  canceled: { label: "Dibatalkan", color: "hsl(0, 65%, 52%)" },
};

const growthConfig: ChartConfig = {
  count: { label: "Murid Baru", color: "hsl(174, 55%, 32%)" },
};

export default function Overview() {
  const [revenueView, setRevenueView] = useState<"monthly" | "daily">(
    "monthly",
  );
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);

  const { data, isLoading } = useDashboardStats();
  const { data: revenue, isLoading: revLoading } = useMonthlyRevenue(
    dateFrom,
    dateTo,
  );
  const { data: dailyRevenue, isLoading: dailyRevLoading } = useDailyRevenue(
    dateFrom,
    dateTo,
  );
  const { data: byPackage, isLoading: pkgLoading } = useBookingsByPackage();
  const { data: statusDist, isLoading: statusLoading } =
    useBookingStatusDistribution();
  const { data: weeklyStats, isLoading: weeklyLoading } =
    useWeeklySessionStats();
  const { data: growth, isLoading: growthLoading } = useStudentGrowth();
  const { data: carType, isLoading: carLoading } = useCarTypeDistribution();

  const renderSkeleton = () => <Skeleton className="h-[250px] w-full" />;

  const isRevChartLoading =
    revenueView === "monthly" ? revLoading : dailyRevLoading;
  const revChartData = revenueView === "monthly" ? revenue : dailyRevenue;
  const revDataKey = revenueView === "monthly" ? "month" : "day";

  const rangeLabel = useMemo(() => {
    const fromStr = dateFrom
      ? format(dateFrom, "dd MMM yyyy", { locale: localeId })
      : "Awal";
    const toStr = dateTo
      ? format(dateTo, "dd MMM yyyy", { locale: localeId })
      : "Sekarang";
    return `${fromStr} — ${toStr}`;
  }, [dateFrom, dateTo]);

  const exportPayload = useMemo(() => {
    const revenueExport = (revChartData || []).map(
      (d: { total: number } & Record<string, unknown>) => ({
        label: d[revDataKey] as string,
        total: d.total as number,
      }),
    );
    return {
      rangeLabel,
      revenue: revenueExport,
      byPackage: byPackage || [],
      statusDist: statusDist || [],
      weeklyStats: weeklyStats || [],
      growth: growth || [],
      carType: carType || [],
      totalIncome: data?.totalIncome ?? 0,
      pendingCount: data?.pendingCount ?? 0,
      todaySessionsCount: data?.todaySessionsCount ?? 0,
    };
  }, [
    revChartData,
    revDataKey,
    rangeLabel,
    byPackage,
    statusDist,
    weeklyStats,
    growth,
    carType,
    data,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Overview</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="h-4 w-4" />
              Export Laporan
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => downloadDashboardPDF(exportPayload)}
              className="gap-2"
            >
              <FileText className="h-4 w-4" />
              Download PDF
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={async () => await downloadDashboardExcel(exportPayload)}
              className="gap-2"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Download Excel
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium text-muted-foreground">
              Total Pemasukan
            </CardTitle>
            <CreditCard className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <p className="text-2xl font-bold text-foreground">
                {formatRupiah(data?.totalIncome ?? 0)}
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-1">
              Bulan ini (verified)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium text-muted-foreground">
              Menunggu Verifikasi
            </CardTitle>
            <Clock className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold text-foreground">
                {data?.pendingCount ?? 0}
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-1">
              Pembayaran pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium text-muted-foreground">
              Sesi Hari Ini
            </CardTitle>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold text-foreground">
                {data?.todaySessionsCount ?? 0}
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-1">
              Jadwal hari ini
            </p>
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
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : data?.todaySessions && data.todaySessions.length > 0 ? (
            <div className="space-y-3">
              {data.todaySessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-start gap-4 rounded-lg border border-border p-4"
                >
                  <div className="flex flex-col items-center text-sm font-mono text-muted-foreground">
                    <span>{format(new Date(session.start_time), "HH:mm")}</span>
                    <span className="text-xs">—</span>
                    <span>{format(new Date(session.end_time), "HH:mm")}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground">
                      {session.student?.name ?? "—"}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {session.student?.pickup_address ?? "—"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">Tidak ada jadwal hari ini.</p>
          )}
        </CardContent>
      </Card>

      {/* Revenue Chart with filters */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-lg">Pemasukan</CardTitle>
            <Tabs
              value={revenueView}
              onValueChange={(v) => setRevenueView(v as "monthly" | "daily")}
            >
              <TabsList className="h-8">
                <TabsTrigger value="monthly" className="text-xs px-3 h-7">
                  Bulanan
                </TabsTrigger>
                <TabsTrigger value="daily" className="text-xs px-3 h-7">
                  Harian
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Date range filter */}
          <div className="flex flex-wrap items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-8 gap-1.5 text-xs",
                    !dateFrom && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="h-3.5 w-3.5" />
                  {dateFrom
                    ? format(dateFrom, "dd MMM yyyy", { locale: localeId })
                    : "Dari tanggal"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateFrom}
                  onSelect={setDateFrom}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>

            <span className="text-xs text-muted-foreground">—</span>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-8 gap-1.5 text-xs",
                    !dateTo && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="h-3.5 w-3.5" />
                  {dateTo
                    ? format(dateTo, "dd MMM yyyy", { locale: localeId })
                    : "Sampai tanggal"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateTo}
                  onSelect={setDateTo}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>

            {(dateFrom || dateTo) && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs"
                onClick={() => {
                  setDateFrom(undefined);
                  setDateTo(undefined);
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isRevChartLoading ? (
            renderSkeleton()
          ) : (
            <ChartContainer
              config={revenueConfig}
              className="aspect-[2/1] w-full"
            >
              <BarChart
                data={revChartData}
                margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-border"
                />
                <XAxis
                  dataKey={revDataKey}
                  className="text-xs"
                  tick={{ fontSize: revenueView === "daily" ? 10 : 12 }}
                  angle={revenueView === "daily" ? -45 : 0}
                  textAnchor={revenueView === "daily" ? "end" : "middle"}
                  height={revenueView === "daily" ? 50 : 30}
                />
                <YAxis
                  tickFormatter={(v) => `${(v / 1000000).toFixed(1)}jt`}
                  className="text-xs"
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => formatRupiah(value as number)}
                    />
                  }
                />
                <Bar
                  dataKey="total"
                  fill="var(--color-total)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Row 2: Package Pie + Status Donut */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Distribusi Paket</CardTitle>
          </CardHeader>
          <CardContent>
            {pkgLoading ? (
              renderSkeleton()
            ) : (
              <ChartContainer config={{}} className="aspect-[4/3] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={byPackage}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius="70%"
                    label={({ name, percent }) =>
                      `${name?.toString().split(" ").pop()} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                    fontSize={12}
                  >
                    {byPackage?.map((_, i) => (
                      <Cell
                        key={i}
                        fill={CHART_COLORS[i % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Status Booking</CardTitle>
          </CardHeader>
          <CardContent>
            {statusLoading ? (
              renderSkeleton()
            ) : (
              <ChartContainer config={{}} className="aspect-[4/3] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={statusDist}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="40%"
                    outerRadius="70%"
                    label={({ name, value }) => `${name} (${value})`}
                    fontSize={12}
                  >
                    {statusDist?.map((_, i) => (
                      <Cell
                        key={i}
                        fill={CHART_COLORS[i % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Weekly Sessions + Student Growth */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sesi per Minggu</CardTitle>
          </CardHeader>
          <CardContent>
            {weeklyLoading ? (
              renderSkeleton()
            ) : (
              <ChartContainer
                config={sessionConfig}
                className="aspect-[4/3] w-full"
              >
                <BarChart
                  data={weeklyStats}
                  margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis dataKey="week" className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="completed"
                    fill="var(--color-completed)"
                    stackId="a"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="scheduled"
                    fill="var(--color-scheduled)"
                    stackId="a"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="canceled"
                    fill="var(--color-canceled)"
                    stackId="a"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pertumbuhan Murid Baru</CardTitle>
          </CardHeader>
          <CardContent>
            {growthLoading ? (
              renderSkeleton()
            ) : (
              <ChartContainer
                config={growthConfig}
                className="aspect-[4/3] w-full"
              >
                <AreaChart
                  data={growth}
                  margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    fill="var(--color-count)"
                    fillOpacity={0.3}
                    stroke="var(--color-count)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Car Type */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tipe Mobil</CardTitle>
          </CardHeader>
          <CardContent>
            {carLoading ? (
              renderSkeleton()
            ) : (
              <ChartContainer config={{}} className="aspect-[4/3] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={carType}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="40%"
                    outerRadius="70%"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    fontSize={12}
                  >
                    {carType?.map((_, i) => (
                      <Cell
                        key={i}
                        fill={CHART_COLORS[i % CHART_COLORS.length]}
                      />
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

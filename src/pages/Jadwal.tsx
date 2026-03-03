import { useState } from "react";
import {
  useSessionsWithStudents,
  useUpdateSession,
} from "@/hooks/useSupabaseData";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, CalendarIcon, X, Clock } from "lucide-react";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Session } from "@/hooks/useSupabaseData";
import type { DateRange } from "react-day-picker";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Jadwal() {
  const { data: sessions, isLoading } = useSessionsWithStudents();
  const updateMutation = useUpdateSession();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<Session["status"]>("scheduled");
  const [editNotes, setEditNotes] = useState("");
  // ISO local datetime string for <input type="datetime-local">
  const [editStartTime, setEditStartTime] = useState("");
  const [editEndTime, setEditEndTime] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const selected = sessions?.find((s) => s.id === selectedId);

  const toLocalDatetimeInput = (iso: string) => {
    const d = new Date(iso);
    // Format: YYYY-MM-DDTHH:mm (required by datetime-local input)
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const openDrawer = (s: NonNullable<typeof selected>) => {
    setSelectedId(s.id);
    setEditStatus(s.status);
    setEditNotes(s.instructor_notes ?? "");
    setEditStartTime(toLocalDatetimeInput(s.start_time));
    setEditEndTime(toLocalDatetimeInput(s.end_time));
  };

  const handleSave = () => {
    if (!selectedId) return;
    // Convert datetime-local string back to ISO UTC
    const toISO = (local: string) =>
      local ? new Date(local).toISOString() : undefined;
    updateMutation.mutate(
      {
        id: selectedId,
        status: editStatus,
        instructor_notes: editNotes,
        start_time: toISO(editStartTime),
        end_time: toISO(editEndTime),
      },
      {
        onSuccess: () => {
          toast.success("Sesi diperbarui!");
          setSelectedId(null);
        },
      },
    );
  };

  const statusColor = (s: string) =>
    s === "completed"
      ? "default"
      : s === "canceled"
        ? "destructive"
        : "secondary";

  const filtered = sessions
    ?.filter((s) => statusFilter === "all" || s.status === statusFilter)
    .filter(
      (s) =>
        s.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.status.toLowerCase().includes(search.toLowerCase()),
    )
    .filter((s) => {
      if (!dateRange?.from) return true;
      const sessionDate = new Date(s.start_time);
      const from = startOfDay(dateRange.from);
      const to = dateRange.to
        ? endOfDay(dateRange.to)
        : endOfDay(dateRange.from);
      return isWithinInterval(sessionDate, { start: from, end: to });
    })
    .slice()
    .sort(
      (a, b) =>
        new Date(b.start_time).getTime() - new Date(a.start_time).getTime(),
    );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Jadwal & Evaluasi</h2>

      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama murid..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="canceled">Canceled</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[240px] justify-start text-left font-normal",
                  !dateRange?.from && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    `${format(dateRange.from, "dd/MM/yyyy")} - ${format(dateRange.to, "dd/MM/yyyy")}`
                  ) : (
                    format(dateRange.from, "dd/MM/yyyy")
                  )
                ) : (
                  <span>Filter Tanggal</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={1}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          {dateRange?.from && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDateRange(undefined)}
              className="h-9 w-9"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Waktu</TableHead>
              <TableHead>Murid</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground py-8"
                >
                  Tidak ada data.
                </TableCell>
              </TableRow>
            ) : (
              filtered?.map((s) => (
                <TableRow
                  key={s.id}
                  className="cursor-pointer"
                  onClick={() => openDrawer(s)}
                >
                  <TableCell>
                    {format(new Date(s.start_time), "dd/MM/yyyy")}
                  </TableCell>
                  <TableCell>
                    {format(new Date(s.start_time), "HH:mm")} –{" "}
                    {format(new Date(s.end_time), "HH:mm")}
                  </TableCell>
                  <TableCell className="font-medium">
                    {s.student?.name ?? "—"}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={statusColor(s.status)}>
                      {capitalize(s.status)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}

      <Drawer
        open={!!selectedId}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Detail Sesi</DrawerTitle>
            <DrawerDescription>
              {selected?.student?.name} —{" "}
              {selected
                ? format(new Date(selected.start_time), "dd/MM/yyyy HH:mm")
                : ""}
            </DrawerDescription>
          </DrawerHeader>
          {selected && (
            <div className="px-4 space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Titik Jemput</p>
                <p className="font-medium text-foreground">
                  {selected.student?.pickup_address ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Status</p>
                <Select
                  value={editStatus}
                  onValueChange={(v) => setEditStatus(v as Session["status"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="canceled">Canceled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  <Clock className="inline h-3.5 w-3.5 mr-1" />
                  Mulai
                </p>
                <Input
                  type="datetime-local"
                  value={editStartTime}
                  onChange={(e) => setEditStartTime(e.target.value)}
                />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  <Clock className="inline h-3.5 w-3.5 mr-1" />
                  Selesai
                </p>
                <Input
                  type="datetime-local"
                  value={editEndTime}
                  onChange={(e) => setEditEndTime(e.target.value)}
                />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Catatan Instruktur
                </p>
                <Textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Tulis catatan evaluasi..."
                  rows={4}
                />
              </div>
            </div>
          )}
          <DrawerFooter>
            <Button onClick={handleSave} disabled={updateMutation.isPending}>
              Simpan
            </Button>
            <DrawerClose asChild>
              <Button variant="outline">Tutup</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

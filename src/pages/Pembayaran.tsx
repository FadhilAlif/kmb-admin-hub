import { useState } from "react";
import {
  useBookingsWithDetails,
  useVerifyPayment,
} from "@/hooks/useSupabaseData";
import { formatRupiah } from "@/lib/mockData";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, CalendarIcon, X } from "lucide-react";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { DateRange } from "react-day-picker";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Pembayaran() {
  const { data: bookings, isLoading } = useBookingsWithDetails();
  const verifyMutation = useVerifyPayment();
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const selected = bookings?.find((b) => b.id === selectedBookingId);

  const filterBySearch = (list: typeof bookings) =>
    list?.filter((b) => {
      const matchSearch =
        b.student?.name.toLowerCase().includes(search.toLowerCase()) ||
        b.package?.name.toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        statusFilter === "all" ||
        b.payment?.status === statusFilter ||
        (statusFilter === "pending" && b.status === "pending_verification");
      const matchDate = (() => {
        if (!dateRange?.from) return true;
        const bookingDate = new Date(b.created_at);
        const from = startOfDay(dateRange.from);
        const to = dateRange.to
          ? endOfDay(dateRange.to)
          : endOfDay(dateRange.from);
        return isWithinInterval(bookingDate, { start: from, end: to });
      })();
      return matchSearch && matchStatus && matchDate;
    }) ?? [];

  const pending = filterBySearch(
    bookings?.filter((b) => b.status === "pending_verification"),
  );
  const verified = filterBySearch(
    bookings?.filter((b) => b.status !== "pending_verification"),
  );

  const handleApprove = () => {
    if (!selectedBookingId) return;
    verifyMutation.mutate(
      { bookingId: selectedBookingId, action: "approve" },
      {
        onSuccess: () => {
          toast.success("Pembayaran diverifikasi!");
          setSelectedBookingId(null);
        },
      },
    );
  };

  const handleReject = () => {
    if (!selectedBookingId || !rejectionReason.trim()) return;
    verifyMutation.mutate(
      {
        bookingId: selectedBookingId,
        action: "reject",
        reason: rejectionReason,
      },
      {
        onSuccess: () => {
          toast.error("Pembayaran ditolak.");
          setSelectedBookingId(null);
          setRejectionReason("");
          setShowRejectInput(false);
        },
      },
    );
  };

  const closeModal = () => {
    setSelectedBookingId(null);
    setShowRejectInput(false);
    setRejectionReason("");
  };

  const BookingTable = ({ data }: { data: typeof pending }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nama Murid</TableHead>
          <TableHead className="hidden sm:table-cell">Paket</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden sm:table-cell">Tanggal</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={5}
              className="text-center text-muted-foreground py-8"
            >
              Tidak ada data.
            </TableCell>
          </TableRow>
        ) : (
          data.map((b) => (
            <TableRow
              key={b.id}
              className="cursor-pointer"
              onClick={() => setSelectedBookingId(b.id)}
            >
              <TableCell className="font-medium">
                {b.student?.name ?? "—"}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {b.package?.name ?? "—"}
              </TableCell>
              <TableCell>{formatRupiah(b.payment?.amount ?? 0)}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    b.payment?.status === "verified"
                      ? "default"
                      : b.payment?.status === "rejected"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {capitalize(b.payment?.status ?? "pending")}
                </Badge>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {format(new Date(b.created_at), "dd/MM/yyyy")}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">
        Pembayaran & Pendaftaran
      </h2>

      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama murid atau paket..."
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
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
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
        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending" className="text-base">
              Pending ({pending.length})
            </TabsTrigger>
            <TabsTrigger value="verified" className="text-base">
              Lainnya ({verified.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="pending">
            <BookingTable data={pending} />
          </TabsContent>
          <TabsContent value="verified">
            <BookingTable data={verified} />
          </TabsContent>
        </Tabs>
      )}

      <Dialog
        open={!!selectedBookingId}
        onOpenChange={(open) => !open && closeModal()}
      >
        <DialogContent className="max-w-md max-h-[85vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="text-lg">Detail Pembayaran</DialogTitle>
            <DialogDescription>
              Verifikasi bukti transfer murid
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 overflow-y-auto flex-1 pr-1">
              <div>
                <p className="text-sm text-muted-foreground">Nama Murid</p>
                <p className="font-semibold text-foreground">
                  {selected.student?.name}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Paket</p>
                <p className="text-foreground">
                  {selected.package?.name} —{" "}
                  {formatRupiah(selected.payment?.amount ?? 0)}
                </p>
              </div>
              {/* <div>
                <p className="text-sm text-muted-foreground">Catatan Murid</p>
                <p className="text-foreground">
                  {selected.student?.student_notes || "—"}
                </p>
              </div> */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Bukti Transfer
                </p>
                {selected.payment?.proof_url?.toLowerCase().endsWith(".pdf") ? (
                  <a
                    href={selected.payment.proof_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download Bukti (PDF)
                  </a>
                ) : (
                  <img
                    src={selected.payment?.proof_url}
                    alt="Bukti transfer"
                    className="w-full rounded-lg border border-border"
                  />
                )}
              </div>

              {selected.status === "pending_verification" && (
                <div className="space-y-3 pt-2">
                  {showRejectInput ? (
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Alasan penolakan..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button
                          variant="destructive"
                          className="flex-1"
                          onClick={handleReject}
                          disabled={
                            !rejectionReason.trim() || verifyMutation.isPending
                          }
                        >
                          Konfirmasi Tolak
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setShowRejectInput(false)}
                        >
                          Batal
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                        onClick={handleApprove}
                        disabled={verifyMutation.isPending}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={() => setShowRejectInput(true)}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

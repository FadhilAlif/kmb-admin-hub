import { useParams, useNavigate } from "react-router-dom";
import {
  useStudent,
  useStudentBookings,
  useStudentSessions,
} from "@/hooks/useSupabaseData";
import { formatRupiah } from "@/lib/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";

export default function PesertaDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: student, isLoading: loadingStudent } = useStudent(id!);
  const { data: bookingsData, isLoading: loadingBookings } = useStudentBookings(
    id!,
  );
  const { data: sessions, isLoading: loadingSessions } = useStudentSessions(
    id!,
  );

  if (loadingStudent)
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  if (!student)
    return <p className="text-muted-foreground">Peserta tidak ditemukan.</p>;

  const completedSessions =
    sessions?.filter((s) => s.status === "completed") ?? [];

  // Group sessions by booking for progress display
  const bookingProgress = bookingsData?.map((b) => {
    const totalSessions = b.package?.total_sessions ?? 0;
    const done =
      sessions?.filter((s) => s.booking_id === b.id && s.status === "completed")
        .length ?? 0;
    return { ...b, totalSessions, done };
  });

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate("/peserta")}
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali
      </Button>

      {/* Student Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{student.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p>
            <span className="text-muted-foreground">Telepon:</span>{" "}
            {student.phone_number}
          </p>
          <p>
            <span className="text-muted-foreground">Alamat Jemput:</span>{" "}
            {student.pickup_address}
          </p>
          {/* <p>
            <span className="text-muted-foreground">Catatan:</span>{" "}
            {student.student_notes || "—"}
          </p> */}
        </CardContent>
      </Card>

      {/* Booking History & Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Riwayat Booking & Progres</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loadingBookings ? (
            <Skeleton className="h-20 w-full" />
          ) : bookingProgress?.length === 0 ? (
            <p className="text-muted-foreground">Belum ada booking.</p>
          ) : (
            bookingProgress?.map((b) => (
              <div
                key={b.id}
                className="border border-border rounded-lg p-4 space-y-2"
              >
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <p className="font-semibold text-foreground">
                    {b.package?.name}
                  </p>
                  <Badge
                    variant={
                      b.status === "active"
                        ? "default"
                        : b.status === "completed"
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {b.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {formatRupiah(b.payment?.amount ?? 0)} —{" "}
                  {format(new Date(b.created_at), "dd/MM/yyyy")}
                </p>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    Selesai {b.done} dari {b.totalSessions} Sesi
                  </p>
                  <Progress
                    value={
                      b.totalSessions > 0 ? (b.done / b.totalSessions) * 100 : 0
                    }
                    className="h-3"
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Instructor Notes Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Catatan Instruktur</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingSessions ? (
            <Skeleton className="h-16 w-full" />
          ) : completedSessions.length === 0 ? (
            <p className="text-muted-foreground">Belum ada catatan.</p>
          ) : (
            <div className="space-y-3">
              {completedSessions
                .sort(
                  (a, b) =>
                    new Date(b.start_time).getTime() -
                    new Date(a.start_time).getTime(),
                )
                .map((s) => (
                  <div
                    key={s.id}
                    className="border-l-4 border-primary pl-4 py-2"
                  >
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(s.start_time), "dd/MM/yyyy HH:mm")}
                    </p>
                    <p className="text-foreground">
                      {s.instructor_notes || "—"}
                    </p>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

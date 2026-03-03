import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";

// ---- Type Aliases ----
export type Student = Tables<"students">;
export type Package = Tables<"packages">;
export type Booking = Tables<"bookings">;
export type Payment = Tables<"payments">;
export type Session = Tables<"sessions">;

// ---- Students ----
export function useStudents() {
  return useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useStudent(id: string) {
  return useQuery({
    queryKey: ["students", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

// ---- Packages ----
export function usePackages() {
  return useQuery({
    queryKey: ["packages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("packages")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useTogglePackageActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      // First get current value
      const { data: pkg, error: fetchError } = await supabase
        .from("packages")
        .select("is_active")
        .eq("id", id)
        .single();
      if (fetchError) throw fetchError;

      const { error } = await supabase
        .from("packages")
        .update({ is_active: !pkg.is_active })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["packages"] }),
  });
}

export function useSavePackage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pkg: {
      id?: string;
      name: string;
      car_type: "mobil_kursus" | "mobil_sendiri";
      price: number;
      total_sessions: number;
      is_active: boolean;
    }) => {
      if (pkg.id) {
        // Update existing
        const { error } = await supabase
          .from("packages")
          .update({
            name: pkg.name,
            car_type: pkg.car_type,
            price: pkg.price,
            total_sessions: pkg.total_sessions,
            is_active: pkg.is_active,
          })
          .eq("id", pkg.id);
        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase.from("packages").insert({
          name: pkg.name,
          car_type: pkg.car_type,
          price: pkg.price,
          total_sessions: pkg.total_sessions,
          is_active: pkg.is_active,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["packages"] }),
  });
}

// ---- Bookings & Payments ----
export function useBookingsWithDetails() {
  return useQuery({
    queryKey: ["bookings-details"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select(
          "*, student:students(*), package:packages(*), payment:payments(*)",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;

      // Flatten: payment comes as array (one-to-many), pick the first
      return (data ?? []).map((b) => ({
        ...b,
        student: b.student as Tables<"students"> | null,
        package: b.package as Tables<"packages"> | null,
        payment: Array.isArray(b.payment)
          ? ((b.payment[0] as Tables<"payments"> | undefined) ?? null)
          : b.payment,
      }));
    },
  });
}

export function useVerifyPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bookingId,
      action,
    }: {
      bookingId: string;
      action: "approve" | "reject";
      reason?: string;
    }) => {
      // Find payment for this booking
      const { data: payment, error: payFetchError } = await supabase
        .from("payments")
        .select("id")
        .eq("booking_id", bookingId)
        .single();
      if (payFetchError) throw payFetchError;

      // Update payment status
      const newPaymentStatus = action === "approve" ? "verified" : "rejected";
      const paymentUpdate: Record<string, unknown> = {
        status: newPaymentStatus,
      };
      if (action === "approve") {
        paymentUpdate.verified_at = new Date().toISOString();
      }
      const { error: payError } = await supabase
        .from("payments")
        .update(paymentUpdate)
        .eq("id", payment.id);
      if (payError) throw payError;

      // Update booking status
      const newBookingStatus = action === "approve" ? "active" : "canceled";
      const { error: bookingError } = await supabase
        .from("bookings")
        .update({ status: newBookingStatus })
        .eq("id", bookingId);
      if (bookingError) throw bookingError;

      // Auto-generate sessions when approved
      if (action === "approve") {
        // Check if sessions already exist for this booking
        const { data: existingSessions } = await supabase
          .from("sessions")
          .select("id")
          .eq("booking_id", bookingId);

        if (!existingSessions || existingSessions.length === 0) {
          // Fetch booking + package info
          const { data: booking, error: bookingFetchError } = await supabase
            .from("bookings")
            .select("package:packages(total_sessions)")
            .eq("id", bookingId)
            .single();
          if (bookingFetchError) throw bookingFetchError;

          const pkg = booking.package as { total_sessions: number } | null;
          const totalSessions = pkg?.total_sessions ?? 1;

          // Generate sessions: start from next Monday at 08:00
          // Each session is 2 hours, spaced 3 days apart
          const sessionsToInsert = [];
          const startBase = new Date();
          // Advance to next Monday
          const dayOfWeek = startBase.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
          const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
          startBase.setDate(startBase.getDate() + daysUntilMonday);
          startBase.setHours(8, 0, 0, 0);

          for (let i = 0; i < totalSessions; i++) {
            const sessionStart = new Date(startBase);
            sessionStart.setDate(startBase.getDate() + i * 3); // 3 days apart
            const sessionEnd = new Date(sessionStart);
            sessionEnd.setHours(sessionStart.getHours() + 2); // 2 hours each

            sessionsToInsert.push({
              booking_id: bookingId,
              session_number: i + 1,
              start_time: sessionStart.toISOString(),
              end_time: sessionEnd.toISOString(),
              status: "scheduled" as const,
              instructor_notes: null,
            });
          }

          const { error: sessError } = await supabase
            .from("sessions")
            .insert(sessionsToInsert);
          if (sessError) throw sessError;
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings-details"] });
      qc.invalidateQueries({ queryKey: ["sessions"] });
      qc.invalidateQueries({ queryKey: ["sessions-students"] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

// ---- Sessions ----
export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sessions")
        .select("*")
        .order("start_time", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useSessionsWithStudents() {
  return useQuery({
    queryKey: ["sessions-students"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sessions")
        .select("*, booking:bookings(*, student:students(*))")
        .order("start_time", { ascending: false });
      if (error) throw error;

      return (data ?? []).map((s) => {
        const booking = s.booking as
          | (Tables<"bookings"> & { student: Tables<"students"> | null })
          | null;
        return {
          ...s,
          student: booking?.student ?? null,
          booking: booking ? { ...booking, student: undefined } : null,
        };
      });
    },
  });
}

export function useUpdateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      instructor_notes,
      start_time,
      end_time,
    }: {
      id: string;
      status: "scheduled" | "completed" | "canceled";
      instructor_notes: string;
      start_time?: string;
      end_time?: string;
    }) => {
      const updatePayload: Record<string, unknown> = {
        status,
        instructor_notes,
      };
      if (start_time) updatePayload.start_time = start_time;
      if (end_time) updatePayload.end_time = end_time;

      const { error } = await supabase
        .from("sessions")
        .update(updatePayload)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sessions"] });
      qc.invalidateQueries({ queryKey: ["sessions-students"] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

// ---- Dashboard Stats ----
export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      // Total income from verified payments
      const { data: verifiedPayments, error: payError } = await supabase
        .from("payments")
        .select("amount")
        .eq("status", "verified");
      if (payError) throw payError;
      const totalIncome = (verifiedPayments ?? []).reduce(
        (sum, p) => sum + p.amount,
        0,
      );

      // Pending verification count — payments yang belum diverifikasi
      const { count: pendingCount, error: pendingError } = await supabase
        .from("payments")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");
      if (pendingError) throw pendingError;

      // Today's sessions
      const today = new Date().toISOString().split("T")[0];
      const { data: todaySessions, error: sessError } = await supabase
        .from("sessions")
        .select("*, booking:bookings(student:students(*))")
        .gte("start_time", `${today}T00:00:00`)
        .lt("start_time", `${today}T23:59:59`)
        .eq("status", "scheduled")
        .order("start_time");
      if (sessError) throw sessError;

      const todaySessionsWithStudents = (todaySessions ?? []).map((s) => {
        const booking = s.booking as
          | (Tables<"bookings"> & { student: Tables<"students"> | null })
          | null;
        return {
          ...s,
          student: booking?.student ?? null,
        };
      });

      return {
        totalIncome,
        pendingCount: pendingCount ?? 0,
        todaySessionsCount: todaySessionsWithStudents.length,
        todaySessions: todaySessionsWithStudents,
      };
    },
  });
}

// ---- Chart Data Hooks ----

export function useMonthlyRevenue(from?: Date, to?: Date) {
  return useQuery({
    queryKey: ["monthly-revenue", from?.toISOString(), to?.toISOString()],
    queryFn: async () => {
      let query = supabase
        .from("payments")
        .select("amount, created_at")
        .eq("status", "verified");

      if (from) query = query.gte("created_at", from.toISOString());
      if (to) {
        const endOfTo = new Date(to);
        endOfTo.setHours(23, 59, 59, 999);
        query = query.lte("created_at", endOfTo.toISOString());
      }

      const { data, error } = await query;
      if (error) throw error;

      const monthMap: Record<string, number> = {};
      (data ?? []).forEach((p) => {
        if (p.created_at) {
          const month = p.created_at.slice(0, 7);
          monthMap[month] = (monthMap[month] || 0) + p.amount;
        }
      });

      // Determine range
      const startDate = from || new Date(2025, 8, 1);
      const endDate = to || new Date();
      const months: { month: string; total: number; rawDate: string }[] = [];
      const labels = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Agu",
        "Sep",
        "Okt",
        "Nov",
        "Des",
      ];
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      while (d <= endDate) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        months.push({
          month: `${labels[d.getMonth()]} ${d.getFullYear().toString().slice(2)}`,
          total: monthMap[key] || 0,
          rawDate: key,
        });
        d.setMonth(d.getMonth() + 1);
      }
      return months;
    },
  });
}

export function useDailyRevenue(from?: Date, to?: Date) {
  return useQuery({
    queryKey: ["daily-revenue", from?.toISOString(), to?.toISOString()],
    queryFn: async () => {
      let query = supabase
        .from("payments")
        .select("amount, created_at")
        .eq("status", "verified");

      if (from) query = query.gte("created_at", from.toISOString());
      if (to) {
        const endOfTo = new Date(to);
        endOfTo.setHours(23, 59, 59, 999);
        query = query.lte("created_at", endOfTo.toISOString());
      }

      const { data, error } = await query;
      if (error) throw error;

      const dayMap: Record<string, number> = {};
      (data ?? []).forEach((p) => {
        if (p.created_at) {
          const day = p.created_at.slice(0, 10);
          dayMap[day] = (dayMap[day] || 0) + p.amount;
        }
      });

      const startDate =
        from || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const endDate = to || new Date();
      const days: { day: string; total: number; rawDate: string }[] = [];
      const d = new Date(startDate);
      while (d <= endDate) {
        const key = d.toISOString().slice(0, 10);
        const label = `${d.getDate()}/${d.getMonth() + 1}`;
        days.push({ day: label, total: dayMap[key] || 0, rawDate: key });
        d.setDate(d.getDate() + 1);
      }
      return days;
    },
  });
}

export function useBookingsByPackage() {
  return useQuery({
    queryKey: ["bookings-by-package"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("package:packages(name)");
      if (error) throw error;

      const counts: Record<string, number> = {};
      (data ?? []).forEach((b) => {
        const name = (b.package as { name: string } | null)?.name || "Lainnya";
        counts[name] = (counts[name] || 0) + 1;
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    },
  });
}

export function useBookingStatusDistribution() {
  return useQuery({
    queryKey: ["booking-status-dist"],
    queryFn: async () => {
      const { data, error } = await supabase.from("bookings").select("status");
      if (error) throw error;

      const statusLabels: Record<string, string> = {
        awaiting_payment: "Menunggu Bayar",
        pending_verification: "Pending",
        active: "Aktif",
        completed: "Selesai",
        canceled: "Dibatalkan",
      };
      const counts: Record<string, number> = {};
      (data ?? []).forEach((b) => {
        const label = statusLabels[b.status ?? ""] || (b.status ?? "Unknown");
        counts[label] = (counts[label] || 0) + 1;
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    },
  });
}

export function useWeeklySessionStats() {
  return useQuery({
    queryKey: ["weekly-session-stats"],
    queryFn: async () => {
      // Last 4 weeks of sessions
      const fourWeeksAgo = new Date();
      fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

      const { data, error } = await supabase
        .from("sessions")
        .select("start_time, status")
        .gte("start_time", fourWeeksAgo.toISOString());
      if (error) throw error;

      const now = new Date();
      const weeks: {
        week: string;
        completed: number;
        scheduled: number;
        canceled: number;
      }[] = [];
      for (let i = 3; i >= 0; i--) {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - (i * 7 + now.getDay()));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        const label = `${weekStart.getDate()}/${weekStart.getMonth() + 1}`;
        const inWeek = (data ?? []).filter((s) => {
          const d = new Date(s.start_time);
          return d >= weekStart && d <= weekEnd;
        });
        weeks.push({
          week: label,
          completed: inWeek.filter((s) => s.status === "completed").length,
          scheduled: inWeek.filter((s) => s.status === "scheduled").length,
          canceled: inWeek.filter((s) => s.status === "canceled").length,
        });
      }
      return weeks;
    },
  });
}

export function useStudentGrowth() {
  return useQuery({
    queryKey: ["student-growth"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("created_at");
      if (error) throw error;

      const monthMap: Record<string, number> = {};
      (data ?? []).forEach((s) => {
        if (s.created_at) {
          const month = s.created_at.slice(0, 7);
          monthMap[month] = (monthMap[month] || 0) + 1;
        }
      });

      const months: { month: string; count: number }[] = [];
      const now = new Date();
      const labels = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Agu",
        "Sep",
        "Okt",
        "Nov",
        "Des",
      ];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        months.push({ month: labels[d.getMonth()], count: monthMap[key] || 0 });
      }
      return months;
    },
  });
}

export function useCarTypeDistribution() {
  return useQuery({
    queryKey: ["car-type-dist"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("package:packages(car_type)");
      if (error) throw error;

      const labels: Record<string, string> = {
        mobil_kursus: "Mobil Kursus",
        mobil_sendiri: "Mobil Sendiri",
      };
      const counts: Record<string, number> = {};
      (data ?? []).forEach((b) => {
        const pkg = b.package as { car_type: string } | null;
        if (pkg) {
          const label = labels[pkg.car_type] || pkg.car_type;
          counts[label] = (counts[label] || 0) + 1;
        }
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    },
  });
}

// ---- Student Sessions (for detail page) ----
export function useStudentSessions(studentId: string) {
  return useQuery({
    queryKey: ["student-sessions", studentId],
    queryFn: async () => {
      // Sessions are linked through bookings
      const { data, error } = await supabase
        .from("sessions")
        .select("*, booking:bookings!inner(student_id)")
        .eq("booking.student_id", studentId)
        .order("start_time", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
  });
}

export function useStudentBookings(studentId: string) {
  return useQuery({
    queryKey: ["student-bookings", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*, package:packages(*), payment:payments(*)")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false });
      if (error) throw error;

      return (data ?? []).map((b) => ({
        ...b,
        package: b.package as Tables<"packages"> | null,
        payment: Array.isArray(b.payment)
          ? ((b.payment[0] as Tables<"payments"> | undefined) ?? null)
          : b.payment,
      }));
    },
    enabled: !!studentId,
  });
}

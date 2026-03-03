import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  mockStudents, mockPackages, mockBookings, mockPayments, mockSessions,
  type Student, type Package, type Booking, type Payment, type Session,
} from "@/lib/mockData";

// Simulated delay
const delay = <T>(data: T, ms = 300): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(data), ms));

// Local mutable copies
let students = [...mockStudents];
let packages = [...mockPackages];
let bookings = [...mockBookings];
let payments = [...mockPayments];
let sessions = [...mockSessions];

// ---- Students ----
export function useStudents() {
  return useQuery({ queryKey: ["students"], queryFn: () => delay(students) });
}

export function useStudent(id: string) {
  return useQuery({
    queryKey: ["students", id],
    queryFn: () => delay(students.find((s) => s.id === id)),
    enabled: !!id,
  });
}

// ---- Packages ----
export function usePackages() {
  return useQuery({ queryKey: ["packages"], queryFn: () => delay(packages) });
}

export function useTogglePackageActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(null, 200);
      packages = packages.map((p) => (p.id === id ? { ...p, is_active: !p.is_active } : p));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["packages"] }),
  });
}

export function useSavePackage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pkg: Omit<Package, "id"> & { id?: string }) => {
      await delay(null, 200);
      if (pkg.id) {
        packages = packages.map((p) => (p.id === pkg.id ? { ...p, ...pkg } as Package : p));
      } else {
        const newPkg: Package = { ...pkg, id: `p${Date.now()}` } as Package;
        packages = [...packages, newPkg];
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["packages"] }),
  });
}

// ---- Bookings & Payments ----
export function useBookingsWithDetails() {
  return useQuery({
    queryKey: ["bookings-details"],
    queryFn: () =>
      delay(
        bookings.map((b) => ({
          ...b,
          student: students.find((s) => s.id === b.student_id),
          package: packages.find((p) => p.id === b.package_id),
          payment: payments.find((pay) => pay.booking_id === b.id),
        }))
      ),
  });
}

export function useVerifyPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ bookingId, action, reason }: { bookingId: string; action: "approve" | "reject"; reason?: string }) => {
      await delay(null, 300);
      const payment = payments.find((p) => p.booking_id === bookingId);
      if (payment) {
        payments = payments.map((p) =>
          p.id === payment.id
            ? { ...p, status: action === "approve" ? "verified" as const : "rejected" as const, rejection_reason: reason }
            : p
        );
      }
      bookings = bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: action === "approve" ? "active" as const : "rejected" as const }
          : b
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings-details"] }),
  });
}

// ---- Sessions ----
export function useSessions() {
  return useQuery({ queryKey: ["sessions"], queryFn: () => delay(sessions) });
}

export function useSessionsWithStudents() {
  return useQuery({
    queryKey: ["sessions-students"],
    queryFn: () =>
      delay(
        sessions.map((s) => ({
          ...s,
          student: students.find((st) => st.id === s.student_id),
          booking: bookings.find((b) => b.id === s.booking_id),
        }))
      ),
  });
}

export function useUpdateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, instructor_notes }: { id: string; status: Session["status"]; instructor_notes: string }) => {
      await delay(null, 200);
      sessions = sessions.map((s) => (s.id === id ? { ...s, status, instructor_notes } : s));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sessions"] });
      qc.invalidateQueries({ queryKey: ["sessions-students"] });
    },
  });
}

// ---- Dashboard Stats ----
export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => {
      const today = new Date().toISOString().split("T")[0];
      const verifiedPayments = payments.filter((p) => p.status === "verified");
      const totalIncome = verifiedPayments.reduce((sum, p) => sum + p.amount, 0);
      const pendingCount = bookings.filter((b) => b.status === "pending_verification").length;
      const todaySessions = sessions.filter((s) => s.start_time.startsWith(today) && s.status === "scheduled");
      const todaySessionsWithStudents = todaySessions.map((s) => ({
        ...s,
        student: students.find((st) => st.id === s.student_id),
      }));
      return delay({ totalIncome, pendingCount, todaySessionsCount: todaySessions.length, todaySessions: todaySessionsWithStudents });
    },
  });
}

// ---- Chart Data Hooks ----

export function useMonthlyRevenue(from?: Date, to?: Date) {
  return useQuery({
    queryKey: ["monthly-revenue", from?.toISOString(), to?.toISOString()],
    queryFn: () => {
      const monthMap: Record<string, number> = {};
      let filtered = payments.filter((p) => p.status === "verified");
      if (from) filtered = filtered.filter((p) => new Date(p.created_at) >= from);
      if (to) {
        const endOfTo = new Date(to);
        endOfTo.setHours(23, 59, 59, 999);
        filtered = filtered.filter((p) => new Date(p.created_at) <= endOfTo);
      }
      filtered.forEach((p) => {
        const month = p.created_at.slice(0, 7);
        monthMap[month] = (monthMap[month] || 0) + p.amount;
      });

      // Determine range
      const startDate = from || new Date(2025, 8, 1);
      const endDate = to || new Date(2026, 1, 28);
      const months: { month: string; total: number; rawDate: string }[] = [];
      const labels = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      while (d <= endDate) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        months.push({ month: `${labels[d.getMonth()]} ${d.getFullYear().toString().slice(2)}`, total: monthMap[key] || 0, rawDate: key });
        d.setMonth(d.getMonth() + 1);
      }
      return delay(months);
    },
  });
}

export function useDailyRevenue(from?: Date, to?: Date) {
  return useQuery({
    queryKey: ["daily-revenue", from?.toISOString(), to?.toISOString()],
    queryFn: () => {
      const dayMap: Record<string, number> = {};
      let filtered = payments.filter((p) => p.status === "verified");
      if (from) filtered = filtered.filter((p) => new Date(p.created_at) >= from);
      if (to) {
        const endOfTo = new Date(to);
        endOfTo.setHours(23, 59, 59, 999);
        filtered = filtered.filter((p) => new Date(p.created_at) <= endOfTo);
      }
      filtered.forEach((p) => {
        const day = p.created_at.slice(0, 10);
        dayMap[day] = (dayMap[day] || 0) + p.amount;
      });

      const startDate = from || new Date(2026, 0, 30);
      const endDate = to || new Date(2026, 1, 28);
      const days: { day: string; total: number; rawDate: string }[] = [];
      const d = new Date(startDate);
      while (d <= endDate) {
        const key = d.toISOString().slice(0, 10);
        const label = `${d.getDate()}/${d.getMonth() + 1}`;
        days.push({ day: label, total: dayMap[key] || 0, rawDate: key });
        d.setDate(d.getDate() + 1);
      }
      return delay(days);
    },
  });
}

export function useBookingsByPackage() {
  return useQuery({
    queryKey: ["bookings-by-package"],
    queryFn: () => {
      const counts: Record<string, number> = {};
      bookings.forEach((b) => {
        const pkg = packages.find((p) => p.id === b.package_id);
        const name = pkg?.name || "Lainnya";
        counts[name] = (counts[name] || 0) + 1;
      });
      return delay(Object.entries(counts).map(([name, value]) => ({ name, value })));
    },
  });
}

export function useBookingStatusDistribution() {
  return useQuery({
    queryKey: ["booking-status-dist"],
    queryFn: () => {
      const statusLabels: Record<string, string> = {
        pending_verification: "Pending",
        active: "Aktif",
        completed: "Selesai",
        rejected: "Ditolak",
      };
      const counts: Record<string, number> = {};
      bookings.forEach((b) => {
        const label = statusLabels[b.status] || b.status;
        counts[label] = (counts[label] || 0) + 1;
      });
      return delay(Object.entries(counts).map(([name, value]) => ({ name, value })));
    },
  });
}

export function useWeeklySessionStats() {
  return useQuery({
    queryKey: ["weekly-session-stats"],
    queryFn: () => {
      // Last 4 weeks
      const weeks: { week: string; completed: number; scheduled: number; canceled: number }[] = [];
      const now = new Date(2026, 1, 28);
      for (let i = 3; i >= 0; i--) {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - (i * 7 + now.getDay()));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        const label = `${weekStart.getDate()}/${weekStart.getMonth() + 1}`;
        const inWeek = sessions.filter((s) => {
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
      return delay(weeks);
    },
  });
}

export function useStudentGrowth() {
  return useQuery({
    queryKey: ["student-growth"],
    queryFn: () => {
      const monthMap: Record<string, number> = {};
      students.forEach((s) => {
        const month = s.created_at.slice(0, 7);
        monthMap[month] = (monthMap[month] || 0) + 1;
      });
      const months: { month: string; count: number }[] = [];
      const now = new Date(2026, 1, 28);
      const labels = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        months.push({ month: labels[d.getMonth()], count: monthMap[key] || 0 });
      }
      return delay(months);
    },
  });
}

export function useCarTypeDistribution() {
  return useQuery({
    queryKey: ["car-type-dist"],
    queryFn: () => {
      const labels: Record<string, string> = {
        mobil_kursus: "Mobil Kursus",
        mobil_sendiri: "Mobil Sendiri",
      };
      const counts: Record<string, number> = {};
      bookings.forEach((b) => {
        const pkg = packages.find((p) => p.id === b.package_id);
        if (pkg) {
          const label = labels[pkg.car_type] || pkg.car_type;
          counts[label] = (counts[label] || 0) + 1;
        }
      });
      return delay(Object.entries(counts).map(([name, value]) => ({ name, value })));
    },
  });
}

// ---- Student Sessions (for detail page) ----
export function useStudentSessions(studentId: string) {
  return useQuery({
    queryKey: ["student-sessions", studentId],
    queryFn: () => delay(sessions.filter((s) => s.student_id === studentId)),
    enabled: !!studentId,
  });
}

export function useStudentBookings(studentId: string) {
  return useQuery({
    queryKey: ["student-bookings", studentId],
    queryFn: () =>
      delay(
        bookings
          .filter((b) => b.student_id === studentId)
          .map((b) => ({
            ...b,
            package: packages.find((p) => p.id === b.package_id),
            payment: payments.find((pay) => pay.booking_id === b.id),
          }))
      ),
    enabled: !!studentId,
  });
}

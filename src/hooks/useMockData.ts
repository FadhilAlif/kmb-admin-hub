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

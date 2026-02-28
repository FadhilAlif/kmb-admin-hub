// Mock data for KMB Admin Dashboard

export interface Student {
  id: string;
  name: string;
  phone_number: string;
  pickup_address: string;
  student_notes: string;
  created_at: string;
}

export interface Package {
  id: string;
  name: string;
  car_type: "mobil_kursus" | "mobil_sendiri";
  price: number;
  total_sessions: number;
  is_active: boolean;
}

export interface Booking {
  id: string;
  student_id: string;
  package_id: string;
  status: "pending_verification" | "active" | "completed" | "rejected";
  created_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  status: "pending" | "verified" | "rejected";
  proof_url: string;
  rejection_reason?: string;
  created_at: string;
}

export interface Session {
  id: string;
  booking_id: string;
  student_id: string;
  start_time: string;
  end_time: string;
  status: "scheduled" | "completed" | "canceled";
  instructor_notes: string;
}

// --- Mock Data ---

export const mockStudents: Student[] = [
  {
    id: "s1",
    name: "Andi Pratama",
    phone_number: "081234567890",
    pickup_address: "Jl. Bantul No. 45, Pandak",
    student_notes: "Sudah punya SIM C, ingin belajar mobil manual",
    created_at: "2026-02-01T08:00:00Z",
  },
  {
    id: "s2",
    name: "Siti Rahayu",
    phone_number: "085678901234",
    pickup_address: "Jl. Imogiri Barat Km 7, Sewon",
    student_notes: "Pemula total, belum pernah nyetir",
    created_at: "2026-02-05T10:00:00Z",
  },
  {
    id: "s3",
    name: "Budi Santoso",
    phone_number: "087890123456",
    pickup_address: "Jl. Parangtritis Km 5, Kretek",
    student_notes: "Sudah bisa dasar, ingin latihan parkir",
    created_at: "2026-02-10T09:00:00Z",
  },
  {
    id: "s4",
    name: "Dewi Lestari",
    phone_number: "082345678901",
    pickup_address: "Jl. Ringroad Selatan No. 12, Kasihan",
    student_notes: "Butuh belajar di jalan raya",
    created_at: "2026-02-15T11:00:00Z",
  },
  {
    id: "s5",
    name: "Rizky Hidayat",
    phone_number: "089012345678",
    pickup_address: "Jl. Wonosari Km 3, Banguntapan",
    student_notes: "Persiapan ujian SIM",
    created_at: "2026-02-20T07:30:00Z",
  },
];

export const mockPackages: Package[] = [
  { id: "p1", name: "Paket Reguler Manual", car_type: "mobil_kursus", price: 850000, total_sessions: 5, is_active: true },
  { id: "p2", name: "Paket Reguler Matic", car_type: "mobil_kursus", price: 900000, total_sessions: 5, is_active: true },
  { id: "p3", name: "Paket Intensif Manual", car_type: "mobil_kursus", price: 1500000, total_sessions: 10, is_active: true },
  { id: "p4", name: "Paket Mobil Sendiri", car_type: "mobil_sendiri", price: 600000, total_sessions: 5, is_active: true },
  { id: "p5", name: "Paket Ujian SIM", car_type: "mobil_kursus", price: 350000, total_sessions: 2, is_active: false },
];

export const mockBookings: Booking[] = [
  { id: "b1", student_id: "s1", package_id: "p1", status: "active", created_at: "2026-02-02T08:00:00Z" },
  { id: "b2", student_id: "s2", package_id: "p2", status: "pending_verification", created_at: "2026-02-25T10:00:00Z" },
  { id: "b3", student_id: "s3", package_id: "p3", status: "active", created_at: "2026-02-12T09:00:00Z" },
  { id: "b4", student_id: "s4", package_id: "p1", status: "pending_verification", created_at: "2026-02-26T11:00:00Z" },
  { id: "b5", student_id: "s5", package_id: "p5", status: "completed", created_at: "2026-02-21T07:30:00Z" },
  { id: "b6", student_id: "s1", package_id: "p4", status: "pending_verification", created_at: "2026-02-27T14:00:00Z" },
];

export const mockPayments: Payment[] = [
  { id: "pay1", booking_id: "b1", amount: 850000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+BCA", created_at: "2026-02-02T08:30:00Z" },
  { id: "pay2", booking_id: "b2", amount: 900000, status: "pending", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+Mandiri", created_at: "2026-02-25T10:30:00Z" },
  { id: "pay3", booking_id: "b3", amount: 1500000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+BRI", created_at: "2026-02-12T09:30:00Z" },
  { id: "pay4", booking_id: "b4", amount: 850000, status: "pending", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+BSI", created_at: "2026-02-26T11:30:00Z" },
  { id: "pay5", booking_id: "b5", amount: 350000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+BNI", created_at: "2026-02-21T08:00:00Z" },
  { id: "pay6", booking_id: "b6", amount: 600000, status: "pending", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+Dana", created_at: "2026-02-27T14:30:00Z" },
];

const today = "2026-02-28";

export const mockSessions: Session[] = [
  // Andi - 3 of 5 done
  { id: "ses1", booking_id: "b1", student_id: "s1", start_time: `${today}T08:00:00Z`, end_time: `${today}T09:30:00Z`, status: "scheduled", instructor_notes: "" },
  { id: "ses2", booking_id: "b1", student_id: "s1", start_time: "2026-02-25T08:00:00Z", end_time: "2026-02-25T09:30:00Z", status: "completed", instructor_notes: "Latihan belok dan putar balik. Sudah cukup baik." },
  { id: "ses3", booking_id: "b1", student_id: "s1", start_time: "2026-02-20T08:00:00Z", end_time: "2026-02-20T09:30:00Z", status: "completed", instructor_notes: "Perkenalan dasar kemudi. Perlu latihan gas & rem." },
  { id: "ses4", booking_id: "b1", student_id: "s1", start_time: "2026-02-22T08:00:00Z", end_time: "2026-02-22T09:30:00Z", status: "completed", instructor_notes: "Latihan jalan lurus & pindah gigi." },
  // Budi - 2 of 10 done
  { id: "ses5", booking_id: "b3", student_id: "s3", start_time: `${today}T10:00:00Z`, end_time: `${today}T11:30:00Z`, status: "scheduled", instructor_notes: "" },
  { id: "ses6", booking_id: "b3", student_id: "s3", start_time: "2026-02-26T10:00:00Z", end_time: "2026-02-26T11:30:00Z", status: "completed", instructor_notes: "Parkir paralel masih perlu banyak latihan." },
  { id: "ses7", booking_id: "b3", student_id: "s3", start_time: "2026-02-24T10:00:00Z", end_time: "2026-02-24T11:30:00Z", status: "completed", instructor_notes: "Latihan parkir tegak lurus. Cukup baik." },
  // Rizky - 2 of 2 done
  { id: "ses8", booking_id: "b5", student_id: "s5", start_time: "2026-02-22T14:00:00Z", end_time: "2026-02-22T15:30:00Z", status: "completed", instructor_notes: "Simulasi ujian SIM. Lulus dengan baik." },
  { id: "ses9", booking_id: "b5", student_id: "s5", start_time: "2026-02-24T14:00:00Z", end_time: "2026-02-24T15:30:00Z", status: "completed", instructor_notes: "Ujian praktek final. Siap untuk tes SIM." },
  // Dewi - future
  { id: "ses10", booking_id: "b4", student_id: "s4", start_time: `${today}T14:00:00Z`, end_time: `${today}T15:30:00Z`, status: "scheduled", instructor_notes: "" },
];

// Helper functions
export function getStudentById(id: string): Student | undefined {
  return mockStudents.find((s) => s.id === id);
}

export function getPackageById(id: string): Package | undefined {
  return mockPackages.find((p) => p.id === id);
}

export function getBookingById(id: string): Booking | undefined {
  return mockBookings.find((b) => b.id === id);
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount);
}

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

// --- Mock Data (expanded for charts) ---

export const mockStudents: Student[] = [
  { id: "s1", name: "Andi Pratama", phone_number: "081234567890", pickup_address: "Jl. Bantul No. 45, Pandak", student_notes: "Sudah punya SIM C, ingin belajar mobil manual", created_at: "2025-09-15T08:00:00Z" },
  { id: "s2", name: "Siti Rahayu", phone_number: "085678901234", pickup_address: "Jl. Imogiri Barat Km 7, Sewon", student_notes: "Pemula total, belum pernah nyetir", created_at: "2025-10-03T10:00:00Z" },
  { id: "s3", name: "Budi Santoso", phone_number: "087890123456", pickup_address: "Jl. Parangtritis Km 5, Kretek", student_notes: "Sudah bisa dasar, ingin latihan parkir", created_at: "2025-10-20T09:00:00Z" },
  { id: "s4", name: "Dewi Lestari", phone_number: "082345678901", pickup_address: "Jl. Ringroad Selatan No. 12, Kasihan", student_notes: "Butuh belajar di jalan raya", created_at: "2025-11-10T11:00:00Z" },
  { id: "s5", name: "Rizky Hidayat", phone_number: "089012345678", pickup_address: "Jl. Wonosari Km 3, Banguntapan", student_notes: "Persiapan ujian SIM", created_at: "2025-11-28T07:30:00Z" },
  { id: "s6", name: "Fitri Wulandari", phone_number: "081345678912", pickup_address: "Jl. Godean Km 4, Sleman", student_notes: "Ingin belajar matic", created_at: "2025-12-05T09:00:00Z" },
  { id: "s7", name: "Agus Setiawan", phone_number: "087654321098", pickup_address: "Jl. Solo Km 8, Kalasan", student_notes: "Pernah belajar tapi lama tidak nyetir", created_at: "2025-12-18T10:00:00Z" },
  { id: "s8", name: "Rina Marlina", phone_number: "082198765432", pickup_address: "Jl. Magelang Km 5, Mlati", student_notes: "Pemula, ingin cepat bisa", created_at: "2026-01-08T08:00:00Z" },
  { id: "s9", name: "Hendro Wijaya", phone_number: "085512345678", pickup_address: "Jl. Kaliurang Km 10, Ngaglik", student_notes: "Sudah bisa manual, mau belajar matic", created_at: "2026-01-22T11:00:00Z" },
  { id: "s10", name: "Maya Putri", phone_number: "081987654321", pickup_address: "Jl. Wates Km 3, Gamping", student_notes: "Persiapan ujian SIM A", created_at: "2026-02-05T10:00:00Z" },
  { id: "s11", name: "Doni Kurniawan", phone_number: "089876543210", pickup_address: "Jl. Bantul Km 9, Pundong", student_notes: "Pemula total", created_at: "2026-02-15T11:00:00Z" },
  { id: "s12", name: "Lina Susanti", phone_number: "082234567891", pickup_address: "Jl. Imogiri Timur Km 5", student_notes: "Ingin latihan parkir paralel", created_at: "2026-02-20T07:30:00Z" },
];

export const mockPackages: Package[] = [
  { id: "p1", name: "Paket Reguler Manual", car_type: "mobil_kursus", price: 850000, total_sessions: 5, is_active: true },
  { id: "p2", name: "Paket Reguler Matic", car_type: "mobil_kursus", price: 900000, total_sessions: 5, is_active: true },
  { id: "p3", name: "Paket Intensif Manual", car_type: "mobil_kursus", price: 1500000, total_sessions: 10, is_active: true },
  { id: "p4", name: "Paket Mobil Sendiri", car_type: "mobil_sendiri", price: 600000, total_sessions: 5, is_active: true },
  { id: "p5", name: "Paket Ujian SIM", car_type: "mobil_kursus", price: 350000, total_sessions: 2, is_active: false },
];

export const mockBookings: Booking[] = [
  // Historical bookings for chart data
  { id: "b-h1", student_id: "s1", package_id: "p1", status: "completed", created_at: "2025-09-20T08:00:00Z" },
  { id: "b-h2", student_id: "s2", package_id: "p2", status: "completed", created_at: "2025-10-05T10:00:00Z" },
  { id: "b-h3", student_id: "s3", package_id: "p3", status: "completed", created_at: "2025-10-25T09:00:00Z" },
  { id: "b-h4", student_id: "s4", package_id: "p1", status: "completed", created_at: "2025-11-12T11:00:00Z" },
  { id: "b-h5", student_id: "s5", package_id: "p5", status: "completed", created_at: "2025-11-30T07:30:00Z" },
  { id: "b-h6", student_id: "s6", package_id: "p2", status: "completed", created_at: "2025-12-08T09:00:00Z" },
  { id: "b-h7", student_id: "s7", package_id: "p4", status: "completed", created_at: "2025-12-20T10:00:00Z" },
  { id: "b-h8", student_id: "s8", package_id: "p3", status: "active", created_at: "2026-01-10T08:00:00Z" },
  { id: "b-h9", student_id: "s9", package_id: "p2", status: "active", created_at: "2026-01-25T11:00:00Z" },
  // Current month
  { id: "b1", student_id: "s1", package_id: "p1", status: "active", created_at: "2026-02-02T08:00:00Z" },
  { id: "b2", student_id: "s2", package_id: "p2", status: "pending_verification", created_at: "2026-02-25T10:00:00Z" },
  { id: "b3", student_id: "s3", package_id: "p3", status: "active", created_at: "2026-02-12T09:00:00Z" },
  { id: "b4", student_id: "s4", package_id: "p1", status: "pending_verification", created_at: "2026-02-26T11:00:00Z" },
  { id: "b5", student_id: "s5", package_id: "p5", status: "completed", created_at: "2026-02-21T07:30:00Z" },
  { id: "b6", student_id: "s10", package_id: "p4", status: "pending_verification", created_at: "2026-02-27T14:00:00Z" },
  { id: "b7", student_id: "s11", package_id: "p4", status: "rejected", created_at: "2026-02-16T09:00:00Z" },
  { id: "b8", student_id: "s12", package_id: "p1", status: "active", created_at: "2026-02-22T10:00:00Z" },
];

export const mockPayments: Payment[] = [
  // Historical verified payments
  { id: "pay-h1", booking_id: "b-h1", amount: 850000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2025-09-20T08:30:00Z" },
  { id: "pay-h2", booking_id: "b-h2", amount: 900000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2025-10-05T10:30:00Z" },
  { id: "pay-h3", booking_id: "b-h3", amount: 1500000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2025-10-25T09:30:00Z" },
  { id: "pay-h4", booking_id: "b-h4", amount: 850000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2025-11-12T11:30:00Z" },
  { id: "pay-h5", booking_id: "b-h5", amount: 350000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2025-11-30T08:00:00Z" },
  { id: "pay-h6", booking_id: "b-h6", amount: 900000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2025-12-08T09:30:00Z" },
  { id: "pay-h7", booking_id: "b-h7", amount: 600000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2025-12-20T10:30:00Z" },
  { id: "pay-h8", booking_id: "b-h8", amount: 1500000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2026-01-10T08:30:00Z" },
  { id: "pay-h9", booking_id: "b-h9", amount: 900000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2026-01-25T11:30:00Z" },
  // Current month
  { id: "pay1", booking_id: "b1", amount: 850000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+BCA", created_at: "2026-02-02T08:30:00Z" },
  { id: "pay2", booking_id: "b2", amount: 900000, status: "pending", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+Mandiri", created_at: "2026-02-25T10:30:00Z" },
  { id: "pay3", booking_id: "b3", amount: 1500000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+BRI", created_at: "2026-02-12T09:30:00Z" },
  { id: "pay4", booking_id: "b4", amount: 850000, status: "pending", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+BSI", created_at: "2026-02-26T11:30:00Z" },
  { id: "pay5", booking_id: "b5", amount: 350000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+BNI", created_at: "2026-02-21T08:00:00Z" },
  { id: "pay6", booking_id: "b6", amount: 600000, status: "pending", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer+Dana", created_at: "2026-02-27T14:30:00Z" },
  { id: "pay7", booking_id: "b8", amount: 850000, status: "verified", proof_url: "https://placehold.co/400x600/e2e8f0/64748b?text=Bukti+Transfer", created_at: "2026-02-22T10:30:00Z" },
];

const today = "2026-02-28";

export const mockSessions: Session[] = [
  // Historical sessions for chart data
  { id: "ses-h1", booking_id: "b-h1", student_id: "s1", start_time: "2025-09-22T08:00:00Z", end_time: "2025-09-22T09:30:00Z", status: "completed", instructor_notes: "Sesi pertama, perkenalan dasar." },
  { id: "ses-h2", booking_id: "b-h1", student_id: "s1", start_time: "2025-09-25T08:00:00Z", end_time: "2025-09-25T09:30:00Z", status: "completed", instructor_notes: "Latihan belok." },
  { id: "ses-h3", booking_id: "b-h2", student_id: "s2", start_time: "2025-10-08T10:00:00Z", end_time: "2025-10-08T11:30:00Z", status: "completed", instructor_notes: "Pemula, perlu banyak latihan." },
  { id: "ses-h4", booking_id: "b-h3", student_id: "s3", start_time: "2025-10-28T09:00:00Z", end_time: "2025-10-28T10:30:00Z", status: "completed", instructor_notes: "Latihan parkir tegak lurus." },
  { id: "ses-h5", booking_id: "b-h4", student_id: "s4", start_time: "2025-11-15T11:00:00Z", end_time: "2025-11-15T12:30:00Z", status: "completed", instructor_notes: "Jalan raya pertama." },
  { id: "ses-h6", booking_id: "b-h5", student_id: "s5", start_time: "2025-12-02T14:00:00Z", end_time: "2025-12-02T15:30:00Z", status: "completed", instructor_notes: "Simulasi ujian." },
  { id: "ses-h7", booking_id: "b-h6", student_id: "s6", start_time: "2025-12-10T09:00:00Z", end_time: "2025-12-10T10:30:00Z", status: "completed", instructor_notes: "Matic dasar." },
  { id: "ses-h8", booking_id: "b-h7", student_id: "s7", start_time: "2025-12-22T10:00:00Z", end_time: "2025-12-22T11:30:00Z", status: "canceled", instructor_notes: "Murid berhalangan." },
  { id: "ses-h9", booking_id: "b-h8", student_id: "s8", start_time: "2026-01-12T08:00:00Z", end_time: "2026-01-12T09:30:00Z", status: "completed", instructor_notes: "Sesi pertama, cukup baik." },
  { id: "ses-h10", booking_id: "b-h8", student_id: "s8", start_time: "2026-01-15T08:00:00Z", end_time: "2026-01-15T09:30:00Z", status: "completed", instructor_notes: "Pindah gigi lancar." },
  { id: "ses-h11", booking_id: "b-h9", student_id: "s9", start_time: "2026-01-28T11:00:00Z", end_time: "2026-01-28T12:30:00Z", status: "completed", instructor_notes: "Matic di jalan raya." },
  // Recent weeks
  { id: "ses-w1", booking_id: "b-h8", student_id: "s8", start_time: "2026-02-03T08:00:00Z", end_time: "2026-02-03T09:30:00Z", status: "completed", instructor_notes: "Latihan parkir." },
  { id: "ses-w2", booking_id: "b-h9", student_id: "s9", start_time: "2026-02-05T11:00:00Z", end_time: "2026-02-05T12:30:00Z", status: "completed", instructor_notes: "Latihan manuver." },
  { id: "ses-w3", booking_id: "b-h8", student_id: "s8", start_time: "2026-02-10T08:00:00Z", end_time: "2026-02-10T09:30:00Z", status: "completed", instructor_notes: "Jalan raya." },
  { id: "ses-w4", booking_id: "b1", student_id: "s1", start_time: "2026-02-11T08:00:00Z", end_time: "2026-02-11T09:30:00Z", status: "canceled", instructor_notes: "Hujan deras." },
  { id: "ses-w5", booking_id: "b3", student_id: "s3", start_time: "2026-02-12T10:00:00Z", end_time: "2026-02-12T11:30:00Z", status: "completed", instructor_notes: "Parkir paralel." },
  // Week of Feb 17
  { id: "ses-w6", booking_id: "b1", student_id: "s1", start_time: "2026-02-17T08:00:00Z", end_time: "2026-02-17T09:30:00Z", status: "completed", instructor_notes: "Latihan belok dan putar balik." },
  { id: "ses-w7", booking_id: "b3", student_id: "s3", start_time: "2026-02-18T10:00:00Z", end_time: "2026-02-18T11:30:00Z", status: "completed", instructor_notes: "Parkir tegak lurus. Cukup baik." },
  { id: "ses-w8", booking_id: "b8", student_id: "s12", start_time: "2026-02-19T14:00:00Z", end_time: "2026-02-19T15:30:00Z", status: "completed", instructor_notes: "Sesi pertama." },
  // Week of Feb 24
  { id: "ses2", booking_id: "b1", student_id: "s1", start_time: "2026-02-25T08:00:00Z", end_time: "2026-02-25T09:30:00Z", status: "completed", instructor_notes: "Latihan belok dan putar balik. Sudah cukup baik." },
  { id: "ses6", booking_id: "b3", student_id: "s3", start_time: "2026-02-26T10:00:00Z", end_time: "2026-02-26T11:30:00Z", status: "completed", instructor_notes: "Parkir paralel masih perlu banyak latihan." },
  { id: "ses8", booking_id: "b5", student_id: "s5", start_time: "2026-02-26T14:00:00Z", end_time: "2026-02-26T15:30:00Z", status: "completed", instructor_notes: "Simulasi ujian SIM. Lulus dengan baik." },
  // Today
  { id: "ses1", booking_id: "b1", student_id: "s1", start_time: `${today}T08:00:00Z`, end_time: `${today}T09:30:00Z`, status: "scheduled", instructor_notes: "" },
  { id: "ses5", booking_id: "b3", student_id: "s3", start_time: `${today}T10:00:00Z`, end_time: `${today}T11:30:00Z`, status: "scheduled", instructor_notes: "" },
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

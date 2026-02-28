

## Enhanced Overview Dashboard with Charts

### Charts to Add (based on your database schema)

1. **Bar Chart - Pemasukan Bulanan**: Monthly revenue from `payments` (verified), showing income trend over the last 6 months
2. **Pie Chart - Distribusi Paket**: Breakdown of bookings by package type from `bookings` + `packages`
3. **Pie Chart - Status Booking**: Distribution of booking statuses (pending, active, completed, rejected)
4. **Bar Chart - Sesi per Minggu**: Weekly session counts (completed vs scheduled vs canceled) from `sessions`
5. **Area Chart - Pendaftaran Murid Baru**: New student registrations over time from `students.created_at`
6. **Donut Chart - Tipe Mobil**: Distribution of `car_type` (mobil_kursus vs mobil_sendiri) from bookings

### Implementation Steps

1. **Expand mock data** in `mockData.ts` — add more historical payments/bookings/sessions across multiple months to make charts meaningful
2. **Add new query hooks** in `useMockData.ts`:
   - `useMonthlyRevenue()` — aggregated monthly payment totals
   - `useBookingsByPackage()` — booking count per package
   - `useBookingStatusDistribution()` — count per status
   - `useWeeklySessionStats()` — sessions grouped by week and status
   - `useStudentGrowth()` — monthly new student count
3. **Rebuild `Overview.tsx`** with a grid layout:
   - Row 1: Existing 3 metric cards (unchanged)
   - Row 2: Bar Chart (Pemasukan Bulanan) + Pie Chart (Distribusi Paket) side by side
   - Row 3: Donut Chart (Status Booking) + Bar Chart (Sesi Mingguan) side by side
   - Row 4: Area Chart (Pertumbuhan Murid Baru)
   - Row 5: Today's schedule list (existing, moved to bottom)
4. **Use recharts** (already installed) with the existing `ChartContainer` component from `src/components/ui/chart.tsx`

### Design Notes
- Charts use theme-aware colors via CSS variables
- Responsive: 2-column on desktop, single column on mobile
- All labels in Bahasa Indonesia
- High contrast colors for accessibility


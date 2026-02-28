

# Admin Dashboard — Kursus Mobil Bantul (KMB)

## Overview
Admin portal for managing a driving course business. Built frontend-first with mock data, designed for accessibility (large text, high contrast) and mobile responsiveness. Primary user: the business owner (non-technical).

## Pages & Features

### 1. Layout & Navigation
- Collapsible sidebar with icons: Overview, Pembayaran, Jadwal, Peserta, Katalog
- Mobile hamburger menu
- Header with sidebar trigger, always visible

### 2. Overview (Dashboard Home)
- 3 metric cards: Total Pemasukan, Menunggu Verifikasi, Sesi Hari Ini
- Timeline list of today's scheduled sessions (student name, time, pickup address)

### 3. Pembayaran & Pendaftaran
- Data table with tabs: Pending / Verified
- Columns: Nama Murid, Paket, Total, Status, Tanggal
- Click row → modal showing payment proof image, student notes
- Approve (green) / Reject (red + rejection reason input) buttons

### 4. Jadwal & Evaluasi
- Weekly calendar view / data table of sessions
- Click session → drawer with pickup address, status dropdown (scheduled/completed/canceled), instructor notes textarea
- Save button to update

### 5. Data Peserta (Mini CRM)
- Student table: name, phone, pickup address
- Detail page (`/students/:id`): booking history, session progress bar ("2 dari 5 Sesi"), instructor notes log

### 6. Katalog Paket
- Package table with all fields
- Add/Edit form: name, car_type (dropdown), price, total_sessions
- Toggle switch for is_active status

## Data Strategy
- `lib/mockData.ts` with realistic Indonesian mock data
- Custom React Query hooks (e.g., `useGetPendingBookings`) returning mock data with simulated delay
- All CRUD operations work against local state for now

## Design
- Minimum 16px body text, high contrast colors
- Accessible buttons with clear color coding (green=approve, red=reject)
- Fully responsive: sidebar on desktop, hamburger on mobile/tablet
- Bahasa Indonesia for all UI labels


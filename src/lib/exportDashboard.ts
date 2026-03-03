import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { formatRupiah } from "@/lib/mockData";

interface RevenueRow { label: string; total: number }
interface DistRow { name: string; value: number }
interface SessionRow { week: string; completed: number; scheduled: number; canceled: number }
interface GrowthRow { month: string; count: number }

interface DashboardExportData {
  rangeLabel: string;
  revenue: RevenueRow[];
  byPackage: DistRow[];
  statusDist: DistRow[];
  weeklyStats: SessionRow[];
  growth: GrowthRow[];
  carType: DistRow[];
  totalIncome: number;
  pendingCount: number;
  todaySessionsCount: number;
}

const PRIMARY: [number, number, number] = [30, 58, 138]; // navy
const ACCENT: [number, number, number] = [59, 130, 246]; // blue
const LIGHT_BG: [number, number, number] = [245, 247, 250];
const DARK_TEXT: [number, number, number] = [15, 23, 42];
const MUTED: [number, number, number] = [100, 116, 139];

function addHeader(doc: jsPDF, title: string, subtitle: string) {
  // Header bar
  doc.setFillColor(...PRIMARY);
  doc.rect(0, 0, 210, 28, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("KMB Admin — Laporan Dashboard", 14, 14);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(subtitle, 14, 22);

  // Thin accent line
  doc.setFillColor(...ACCENT);
  doc.rect(0, 28, 210, 1.5, "F");
}

function addSectionTitle(doc: jsPDF, y: number, title: string): number {
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK_TEXT);
  doc.text(title, 14, y);
  // Underline
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.5);
  doc.line(14, y + 1.5, 80, y + 1.5);
  return y + 8;
}

function checkPageBreak(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > 275) {
    doc.addPage();
    return 20;
  }
  return y;
}

const tableHeadStyle = {
  fillColor: PRIMARY as [number, number, number],
  textColor: [255, 255, 255] as [number, number, number],
  fontStyle: "bold" as const,
  fontSize: 9,
  cellPadding: 3,
};

const tableBodyStyle = {
  fontSize: 9,
  cellPadding: 2.5,
  textColor: DARK_TEXT as [number, number, number],
};

const tableAlternateRow = {
  fillColor: LIGHT_BG as [number, number, number],
};

export function downloadDashboardPDF(data: DashboardExportData) {
  const doc = new jsPDF();
  const today = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  addHeader(doc, "Laporan Dashboard", `Dicetak: ${today}  •  Periode: ${data.rangeLabel}`);

  let y = 38;

  // Summary cards
  doc.setFillColor(...LIGHT_BG);
  doc.roundedRect(14, y, 55, 22, 3, 3, "F");
  doc.roundedRect(77, y, 55, 22, 3, 3, "F");
  doc.roundedRect(140, y, 55, 22, 3, 3, "F");

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...MUTED);
  doc.text("Total Pemasukan", 18, y + 7);
  doc.text("Menunggu Verifikasi", 81, y + 7);
  doc.text("Sesi Hari Ini", 144, y + 7);

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK_TEXT);
  doc.text(formatRupiah(data.totalIncome), 18, y + 16);
  doc.text(String(data.pendingCount), 81, y + 16);
  doc.text(String(data.todaySessionsCount), 144, y + 16);

  y += 30;

  // 1. Revenue table
  y = addSectionTitle(doc, y, "📊 Pemasukan");
  const revTotal = data.revenue.reduce((s, r) => s + r.total, 0);
  autoTable(doc, {
    startY: y,
    head: [["Periode", "Pemasukan (Rp)"]],
    body: [
      ...data.revenue.map((r) => [r.label, formatRupiah(r.total)]),
    ],
    foot: [["TOTAL", formatRupiah(revTotal)]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: { ...tableHeadStyle, fillColor: [40, 70, 150] as [number, number, number] },
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 2. Package distribution
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "📦 Distribusi Paket");
  const pkgTotal = data.byPackage.reduce((s, r) => s + r.value, 0);
  autoTable(doc, {
    startY: y,
    head: [["Paket", "Jumlah Booking", "Persentase"]],
    body: data.byPackage.map((r) => [r.name, String(r.value), `${((r.value / pkgTotal) * 100).toFixed(1)}%`]),
    foot: [["TOTAL", String(pkgTotal), "100%"]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: { ...tableHeadStyle, fillColor: [40, 70, 150] as [number, number, number] },
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 3. Status booking
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "📋 Status Booking");
  const statusTotal = data.statusDist.reduce((s, r) => s + r.value, 0);
  autoTable(doc, {
    startY: y,
    head: [["Status", "Jumlah", "Persentase"]],
    body: data.statusDist.map((r) => [r.name, String(r.value), `${((r.value / statusTotal) * 100).toFixed(1)}%`]),
    foot: [["TOTAL", String(statusTotal), "100%"]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: { ...tableHeadStyle, fillColor: [40, 70, 150] as [number, number, number] },
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 4. Weekly sessions
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "📅 Sesi per Minggu");
  autoTable(doc, {
    startY: y,
    head: [["Minggu", "Selesai", "Terjadwal", "Dibatalkan", "Total"]],
    body: data.weeklyStats.map((r) => [r.week, String(r.completed), String(r.scheduled), String(r.canceled), String(r.completed + r.scheduled + r.canceled)]),
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 5. Student growth
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "📈 Pertumbuhan Murid Baru");
  autoTable(doc, {
    startY: y,
    head: [["Bulan", "Murid Baru"]],
    body: data.growth.map((r) => [r.month, String(r.count)]),
    foot: [["TOTAL", String(data.growth.reduce((s, r) => s + r.count, 0))]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: { ...tableHeadStyle, fillColor: [40, 70, 150] as [number, number, number] },
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 6. Car type
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "🚗 Tipe Mobil");
  const carTotal = data.carType.reduce((s, r) => s + r.value, 0);
  autoTable(doc, {
    startY: y,
    head: [["Tipe", "Jumlah", "Persentase"]],
    body: data.carType.map((r) => [r.name, String(r.value), `${((r.value / carTotal) * 100).toFixed(1)}%`]),
    foot: [["TOTAL", String(carTotal), "100%"]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: { ...tableHeadStyle, fillColor: [40, 70, 150] as [number, number, number] },
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(`KMB Admin  •  Halaman ${i} dari ${pageCount}`, 14, 290);
    doc.text(today, 196, 290, { align: "right" });
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(14, 286, 196, 286);
  }

  doc.save(`laporan-dashboard-kmb-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function downloadDashboardExcel(data: DashboardExportData) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Ringkasan
  const summaryData = [
    ["Laporan Dashboard KMB Admin"],
    [`Periode: ${data.rangeLabel}`],
    [`Dicetak: ${new Date().toLocaleDateString("id-ID")}`],
    [],
    ["Metrik", "Nilai"],
    ["Total Pemasukan", data.totalIncome],
    ["Menunggu Verifikasi", data.pendingCount],
    ["Sesi Hari Ini", data.todaySessionsCount],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary["!cols"] = [{ wch: 25 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, "Ringkasan");

  // Sheet 2: Pemasukan
  const revTotal = data.revenue.reduce((s, r) => s + r.total, 0);
  const wsRev = XLSX.utils.aoa_to_sheet([
    ["Periode", "Pemasukan"],
    ...data.revenue.map((r) => [r.label, r.total]),
    ["TOTAL", revTotal],
  ]);
  wsRev["!cols"] = [{ wch: 15 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsRev, "Pemasukan");

  // Sheet 3: Distribusi Paket
  const pkgTotal = data.byPackage.reduce((s, r) => s + r.value, 0);
  const wsPkg = XLSX.utils.aoa_to_sheet([
    ["Paket", "Jumlah", "Persentase"],
    ...data.byPackage.map((r) => [r.name, r.value, `${((r.value / pkgTotal) * 100).toFixed(1)}%`]),
    ["TOTAL", pkgTotal, "100%"],
  ]);
  wsPkg["!cols"] = [{ wch: 25 }, { wch: 10 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsPkg, "Distribusi Paket");

  // Sheet 4: Status Booking
  const statusTotal = data.statusDist.reduce((s, r) => s + r.value, 0);
  const wsStatus = XLSX.utils.aoa_to_sheet([
    ["Status", "Jumlah", "Persentase"],
    ...data.statusDist.map((r) => [r.name, r.value, `${((r.value / statusTotal) * 100).toFixed(1)}%`]),
    ["TOTAL", statusTotal, "100%"],
  ]);
  wsStatus["!cols"] = [{ wch: 20 }, { wch: 10 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsStatus, "Status Booking");

  // Sheet 5: Sesi Mingguan
  const wsSess = XLSX.utils.aoa_to_sheet([
    ["Minggu", "Selesai", "Terjadwal", "Dibatalkan", "Total"],
    ...data.weeklyStats.map((r) => [r.week, r.completed, r.scheduled, r.canceled, r.completed + r.scheduled + r.canceled]),
  ]);
  wsSess["!cols"] = [{ wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, wsSess, "Sesi Mingguan");

  // Sheet 6: Pertumbuhan Murid
  const wsGrowth = XLSX.utils.aoa_to_sheet([
    ["Bulan", "Murid Baru"],
    ...data.growth.map((r) => [r.month, r.count]),
    ["TOTAL", data.growth.reduce((s, r) => s + r.count, 0)],
  ]);
  wsGrowth["!cols"] = [{ wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsGrowth, "Pertumbuhan Murid");

  // Sheet 7: Tipe Mobil
  const carTotal = data.carType.reduce((s, r) => s + r.value, 0);
  const wsCar = XLSX.utils.aoa_to_sheet([
    ["Tipe", "Jumlah", "Persentase"],
    ...data.carType.map((r) => [r.name, r.value, `${((r.value / carTotal) * 100).toFixed(1)}%`]),
    ["TOTAL", carTotal, "100%"],
  ]);
  wsCar["!cols"] = [{ wch: 20 }, { wch: 10 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsCar, "Tipe Mobil");

  XLSX.writeFile(wb, `laporan-dashboard-kmb-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

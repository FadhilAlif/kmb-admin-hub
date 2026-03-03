import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { formatRupiah } from "@/lib/mockData";

// jspdf-autotable attaches lastAutoTable to the jsPDF instance at runtime.
// We extend the type here so we don't need `as any` anywhere.
interface JsPDFWithAutoTable extends jsPDF {
  lastAutoTable: {
    finalY: number;
  };
}

interface RevenueRow {
  label: string;
  total: number;
}
interface DistRow {
  name: string;
  value: number;
}
interface SessionRow {
  week: string;
  completed: number;
  scheduled: number;
  canceled: number;
}
interface GrowthRow {
  month: string;
  count: number;
}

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

// Teal-cyan theme colors for PDF
const PRIMARY: [number, number, number] = [18, 100, 92];
const ACCENT: [number, number, number] = [32, 148, 135];
const LIGHT_BG: [number, number, number] = [240, 248, 246];
const DARK_TEXT: [number, number, number] = [15, 35, 32];
const MUTED: [number, number, number] = [90, 120, 115];
const FOOTER_LINE: [number, number, number] = [32, 148, 135];

function addHeader(doc: jsPDF, subtitle: string) {
  // Gradient-like header with two-tone
  doc.setFillColor(...PRIMARY);
  doc.rect(0, 0, 210, 26, "F");
  doc.setFillColor(...ACCENT);
  doc.rect(0, 26, 210, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.setFont("helvetica", "bold");
  doc.text("KMB Admin  |  Laporan Dashboard", 14, 13);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.text(subtitle, 14, 20);
}

function addSectionTitle(doc: jsPDF, y: number, title: string): number {
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK_TEXT);
  doc.text(title, 14, y);
  // Accent underline
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.6);
  doc.line(14, y + 2, 14 + doc.getTextWidth(title), y + 2);
  return y + 8;
}

function checkPageBreak(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > 272) {
    doc.addPage();
    return 18;
  }
  return y;
}

const tableHeadStyle = {
  fillColor: PRIMARY as [number, number, number],
  textColor: [255, 255, 255] as [number, number, number],
  fontStyle: "bold" as const,
  fontSize: 9,
  cellPadding: 3.5,
};

const tableBodyStyle = {
  fontSize: 9,
  cellPadding: 3,
  textColor: DARK_TEXT as [number, number, number],
};

const tableAlternateRow = {
  fillColor: LIGHT_BG as [number, number, number],
};

const footerStyle = {
  fillColor: [24, 118, 108] as [number, number, number],
  textColor: [255, 255, 255] as [number, number, number],
  fontStyle: "bold" as const,
  fontSize: 9,
  cellPadding: 3.5,
};

function addPageFooters(doc: jsPDF, today: string) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(...FOOTER_LINE);
    doc.setLineWidth(0.3);
    doc.line(14, 284, 196, 284);
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(`KMB Admin Dashboard  |  Halaman ${i} / ${pageCount}`, 14, 289);
    doc.text(today, 196, 289, { align: "right" });
  }
}

export function downloadDashboardPDF(data: DashboardExportData) {
  const doc = new jsPDF();
  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  addHeader(doc, `Dicetak: ${today}   |   Periode: ${data.rangeLabel}`);

  let y = 36;

  // Summary cards
  const cardW = 56;
  const cardH = 22;
  const cards = [
    { label: "Total Pemasukan", value: formatRupiah(data.totalIncome), x: 14 },
    { label: "Menunggu Verifikasi", value: String(data.pendingCount), x: 77 },
    { label: "Sesi Hari Ini", value: String(data.todaySessionsCount), x: 140 },
  ];
  cards.forEach((c) => {
    doc.setFillColor(...LIGHT_BG);
    doc.roundedRect(c.x, y, cardW, cardH, 3, 3, "F");
    doc.setDrawColor(200, 220, 218);
    doc.setLineWidth(0.3);
    doc.roundedRect(c.x, y, cardW, cardH, 3, 3, "S");
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...MUTED);
    doc.text(c.label, c.x + 4, y + 7);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...DARK_TEXT);
    doc.text(c.value, c.x + 4, y + 17);
  });

  y += 30;

  // 1. Pemasukan
  y = addSectionTitle(doc, y, "Pemasukan");
  const revTotal = data.revenue.reduce((s, r) => s + r.total, 0);
  autoTable(doc, {
    startY: y,
    head: [["Periode", "Pemasukan (Rp)"]],
    body: data.revenue.map((r) => [r.label, formatRupiah(r.total)]),
    foot: [["TOTAL", formatRupiah(revTotal)]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: footerStyle,
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 10;

  // 2. Distribusi Paket
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "Distribusi Paket");
  const pkgTotal = data.byPackage.reduce((s, r) => s + r.value, 0);
  autoTable(doc, {
    startY: y,
    head: [["Paket", "Jumlah Booking", "Persentase"]],
    body: data.byPackage.map((r) => [
      r.name,
      String(r.value),
      `${((r.value / pkgTotal) * 100).toFixed(1)}%`,
    ]),
    foot: [["TOTAL", String(pkgTotal), "100%"]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: footerStyle,
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 10;

  // 3. Status Booking
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "Status Booking");
  const statusTotal = data.statusDist.reduce((s, r) => s + r.value, 0);
  autoTable(doc, {
    startY: y,
    head: [["Status", "Jumlah", "Persentase"]],
    body: data.statusDist.map((r) => [
      r.name,
      String(r.value),
      `${((r.value / statusTotal) * 100).toFixed(1)}%`,
    ]),
    foot: [["TOTAL", String(statusTotal), "100%"]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: footerStyle,
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 10;

  // 4. Sesi per Minggu
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "Sesi per Minggu");
  autoTable(doc, {
    startY: y,
    head: [["Minggu", "Selesai", "Terjadwal", "Dibatalkan", "Total"]],
    body: data.weeklyStats.map((r) => [
      r.week,
      String(r.completed),
      String(r.scheduled),
      String(r.canceled),
      String(r.completed + r.scheduled + r.canceled),
    ]),
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 10;

  // 5. Pertumbuhan Murid Baru
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "Pertumbuhan Murid Baru");
  autoTable(doc, {
    startY: y,
    head: [["Bulan", "Murid Baru"]],
    body: data.growth.map((r) => [r.month, String(r.count)]),
    foot: [["TOTAL", String(data.growth.reduce((s, r) => s + r.count, 0))]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: footerStyle,
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });
  y = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 10;

  // 6. Tipe Mobil
  y = checkPageBreak(doc, y, 50);
  y = addSectionTitle(doc, y, "Tipe Mobil");
  const carTotal = data.carType.reduce((s, r) => s + r.value, 0);
  autoTable(doc, {
    startY: y,
    head: [["Tipe", "Jumlah", "Persentase"]],
    body: data.carType.map((r) => [
      r.name,
      String(r.value),
      `${((r.value / carTotal) * 100).toFixed(1)}%`,
    ]),
    foot: [["TOTAL", String(carTotal), "100%"]],
    headStyles: tableHeadStyle,
    bodyStyles: tableBodyStyle,
    footStyles: footerStyle,
    alternateRowStyles: tableAlternateRow,
    margin: { left: 14, right: 14 },
  });

  addPageFooters(doc, today);
  doc.save(
    `laporan-dashboard-kmb-${new Date().toISOString().slice(0, 10)}.pdf`,
  );
}

export async function downloadDashboardExcel(data: DashboardExportData) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "KMB Admin";
  wb.created = new Date();

  const addSheet = (
    name: string,
    rows: (string | number)[][],
    colWidths: number[],
  ) => {
    const ws = wb.addWorksheet(name);
    rows.forEach((row) => ws.addRow(row));
    colWidths.forEach((width, i) => {
      ws.getColumn(i + 1).width = width;
    });
    return ws;
  };

  // Sheet 1: Ringkasan
  addSheet(
    "Ringkasan",
    [
      ["Laporan Dashboard KMB Admin"],
      [`Periode: ${data.rangeLabel}`],
      [`Dicetak: ${new Date().toLocaleDateString("id-ID")}`],
      [],
      ["Metrik", "Nilai"],
      ["Total Pemasukan", data.totalIncome],
      ["Menunggu Verifikasi", data.pendingCount],
      ["Sesi Hari Ini", data.todaySessionsCount],
    ],
    [25, 20],
  );

  // Sheet 2: Pemasukan
  const revTotal = data.revenue.reduce((s, r) => s + r.total, 0);
  addSheet(
    "Pemasukan",
    [
      ["Periode", "Pemasukan"],
      ...data.revenue.map((r) => [r.label, r.total]),
      ["TOTAL", revTotal],
    ],
    [15, 20],
  );

  // Sheet 3: Distribusi Paket
  const pkgTotal = data.byPackage.reduce((s, r) => s + r.value, 0);
  addSheet(
    "Distribusi Paket",
    [
      ["Paket", "Jumlah", "Persentase"],
      ...data.byPackage.map((r) => [
        r.name,
        r.value,
        `${((r.value / pkgTotal) * 100).toFixed(1)}%`,
      ]),
      ["TOTAL", pkgTotal, "100%"],
    ],
    [25, 10, 12],
  );

  // Sheet 4: Status Booking
  const statusTotal = data.statusDist.reduce((s, r) => s + r.value, 0);
  addSheet(
    "Status Booking",
    [
      ["Status", "Jumlah", "Persentase"],
      ...data.statusDist.map((r) => [
        r.name,
        r.value,
        `${((r.value / statusTotal) * 100).toFixed(1)}%`,
      ]),
      ["TOTAL", statusTotal, "100%"],
    ],
    [20, 10, 12],
  );

  // Sheet 5: Sesi Mingguan
  addSheet(
    "Sesi Mingguan",
    [
      ["Minggu", "Selesai", "Terjadwal", "Dibatalkan", "Total"],
      ...data.weeklyStats.map((r) => [
        r.week,
        r.completed,
        r.scheduled,
        r.canceled,
        r.completed + r.scheduled + r.canceled,
      ]),
    ],
    [12, 10, 10, 10, 10],
  );

  // Sheet 6: Pertumbuhan Murid
  addSheet(
    "Pertumbuhan Murid",
    [
      ["Bulan", "Murid Baru"],
      ...data.growth.map((r) => [r.month, r.count]),
      ["TOTAL", data.growth.reduce((s, r) => s + r.count, 0)],
    ],
    [12, 12],
  );

  // Sheet 7: Tipe Mobil
  const carTotal = data.carType.reduce((s, r) => s + r.value, 0);
  addSheet(
    "Tipe Mobil",
    [
      ["Tipe", "Jumlah", "Persentase"],
      ...data.carType.map((r) => [
        r.name,
        r.value,
        `${((r.value / carTotal) * 100).toFixed(1)}%`,
      ]),
      ["TOTAL", carTotal, "100%"],
    ],
    [20, 10, 12],
  );

  // Generate file dan trigger download via Blob
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `laporan-dashboard-kmb-${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

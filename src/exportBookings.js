// Excel export for the admin booking history.
// Kept in its own module so the ~400 kB xlsx bundle is code-split: customers
// never download it, the admin pays for it only when they click Export.
import * as XLSX from "xlsx";

export const BOOKING_HEADERS = [
  "#",
  "BookingCode",
  "ShowDate",
  "ShowTime",
  "CustomerName",
  "Phone",
  "Seats",
  "SeatCount",
  "Total (THB)",
  "Status",
  "PaidAt",
  "EventId",
  "BookedAt",
  "Notes",
];

/** Lookup columns come back as arrays; flatten them to plain text. */
function flat(v) {
  if (Array.isArray(v)) return v.filter((x) => x !== null && x !== undefined).join(", ");
  return v === null || v === undefined ? "" : v;
}

function seatsOf(f) {
  let s = f.Seats;
  if (typeof s === "string") {
    try {
      s = JSON.parse(s);
    } catch {
      s = [];
    }
  }
  return Array.isArray(s) ? s.join(", ") : flat(s);
}

/** Booking records (v3 {id, fields}) -> array-of-arrays for the sheet. */
export function bookingRows(recs) {
  return recs.map((r, i) => {
    const f = r.fields || {};
    const count = Number(f.SeatCount) || 0;
    const total = Number(f.Total) || 0;
    return [
      i + 1,
      flat(f.BookingCode),
      String(flat(f.ShowDate) || f._showDate || "").slice(0, 10),
      flat(f.ShowTime) || f._startTime || "",
      flat(f.CustomerName),
      flat(f.Phone),
      seatsOf(f),
      count,
      total,
      flat(f.Status),
      flat(f.PaidAt),
      Number(f.EventId) || "",
      String(f.CreatedAt || "").slice(0, 16).replace("T", " "),
      flat(f.Notes),
    ];
  });
}

export function buildWorkbook(recs, sheetName = "Bookings") {
  const rows = [BOOKING_HEADERS, ...bookingRows(recs)];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = [
    { wch: 4 },
    { wch: 13 },
    { wch: 11 },
    { wch: 8 },
    { wch: 26 },
    { wch: 14 },
    { wch: 28 },
    { wch: 9 },
    { wch: 11 },
    { wch: 11 },
    { wch: 16 },
    { wch: 8 },
    { wch: 16 },
    { wch: 30 },
  ];
  ws["!freeze"] = { xSplit: 0, ySplit: 1 };
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, String(sheetName).slice(0, 31) || "Bookings");
  return wb;
}

export function exportBookings(recs, { sheetName = "Bookings", filename } = {}) {
  const wb = buildWorkbook(recs, sheetName);
  XLSX.writeFile(wb, filename || "bookings.xlsx", { compression: true });
}

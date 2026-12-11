/**
 * Data & Action Service Layer for Chofia's Glam
 * ---------------------------------------------------------------------------
 * Currently reads static local CSV / asset folders and triggers mailto: emails.
 * When migrating to an ASP.NET Core (C#) + SQL Server (SSMS) backend, replace
 * the internals of these functions with fetch('/api/...') calls while keeping
 * the returned data shapes identical so React components need zero rewrites.
 */

// Hardcoded recipient email(s) for booking notifications (comma-separated if multiple)
export const SALON_RECIPIENT_EMAILS = 'williamdpaar@gmail.com';

/**
 * Simple CSV parser that handles quoted values containing commas.
 */
function parseCSV(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.trim());

  return lines.slice(1).map((line, index) => {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    const row = { id: index + 1 };
    headers.forEach((header, idx) => {
      row[header] = values[idx] || '';
    });
    return row;
  });
}

/**
 * Fetches menu services from /public/data/menu.csv.
 * Future SQL Server equivalent: GET /api/services
 */
export async function fetchMenuServices() {
  const response = await fetch('/data/menu.csv');
  if (!response.ok) {
    throw new Error('Unable to load menu.csv');
  }
  const csvText = await response.text();
  return parseCSV(csvText);
}

/**
 * Dynamically imports all image files placed inside src/assets/reviews/.
 * Future SQL Server equivalent: GET /api/reviews
 */
export function fetchReviewGallery() {
  const imageModules = import.meta.glob(
    '../assets/reviews/*.{png,jpg,jpeg,webp,gif,svg}',
    { eager: true }
  );

  return Object.entries(imageModules).map(([path, mod], index) => {
    const fileName = path.split('/').pop() || `review-${index + 1}`;
    const cleanLabel = fileName
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    return {
      id: index + 1,
      src: mod.default,
      alt: cleanLabel
    };
  });
}

/**
 * Formats booking details and opens the client's email app pre-addressed
 * to SALON_RECIPIENT_EMAILS.
 * Future SQL Server equivalent: POST /api/appointments
 */
export async function submitAppointmentRequest(bookingData) {
  const subject = encodeURIComponent(
    `New Appointment Request - ${bookingData.clientName} (${bookingData.service})`
  );

  const bodyLines = [
    "Hello Chofia's Glam Team,",
    '',
    'A new appointment request has been submitted:',
    `• Client Name: ${bookingData.clientName}`,
    `• Phone: ${bookingData.phone}`,
    `• Client Email: ${bookingData.email || 'Not provided'}`,
    `• Requested Service: ${bookingData.service}`,
    `• Preferred Date: ${bookingData.preferredDate}`,
    `• Preferred Time: ${bookingData.preferredTime}`,
    `• Notes: ${bookingData.notes || 'None'}`,
    '',
    "Sent from Chofia's Glam Website"
  ];

  const body = encodeURIComponent(bodyLines.join('\n'));
  const mailtoUrl = `mailto:${SALON_RECIPIENT_EMAILS}?subject=${subject}&body=${body}`;

  window.location.href = mailtoUrl;
  return { success: true, mailtoUrl };
}

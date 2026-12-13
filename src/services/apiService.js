/**
 * Data & Action Service Layer for Chofia's Glam
 * ---------------------------------------------------------------------------
 * Reads static local CSV / asset folders and posts appointment requests to the
 * local Python API server so Gmail credentials and recipient addresses stay
 * strictly on the backend.
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL =
  rawBaseUrl !== undefined
    ? rawBaseUrl.trim().replace(/^\/+|\/+$/g, '')
    : 'http://127.0.0.1:8765';
const EMAIL_API_URL = API_BASE_URL
  ? `${API_BASE_URL}/api/send-appointment-email`
  : '/api/send-appointment-email';

function parseCSV(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());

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

export async function fetchMenuServices() {
  let response = await fetch('/data/services.csv');
  if (!response.ok) {
    response = await fetch('/data/menu.csv');
  }
  if (!response.ok) {
    throw new Error('Unable to load services.csv or menu.csv');
  }
  const csvText = await response.text();
  return parseCSV(csvText);
}

/**
 * Loads review metadata from /data/reviews.csv (imgname, rating, user, description)
 * and pairs each entry with its matching asset in src/assets/reviews/ (case-insensitive).
 */
export async function fetchReviewGallery() {
  const imageModules = import.meta.glob(
    '../assets/reviews/*.{png,jpg,jpeg,webp,gif,svg,PNG,JPG,JPEG,WEBP,GIF,SVG}',
    { eager: true }
  );

  const imageMap = {};
  const fallbackList = [];

  Object.entries(imageModules).forEach(([path, mod]) => {
    const fileName = (path.split('/').pop() || '').toLowerCase();
    const baseName = fileName.replace(/\.[^/.]+$/, '');
    imageMap[fileName] = mod.default;
    imageMap[baseName] = mod.default;
    fallbackList.push({ fileName, baseName, src: mod.default });
  });

  const response = await fetch('/data/reviews.csv');
  if (!response.ok) {
    throw new Error('Unable to load reviews.csv');
  }

  const csvText = await response.text();
  const rows = parseCSV(csvText);

  return rows.map((row, index) => {
    const rawImg = (row.imgname || '').trim();
    const cleanFileName = rawImg
      .replace(/^\/+/, '')
      .replace(/^src\/assets\/reviews\//i, '')
      .replace(/^assets\/reviews\//i, '')
      .replace(/^reviews\//i, '');
    const lowerImg = cleanFileName.toLowerCase();
    const lowerBase = lowerImg.replace(/\.[^/.]+$/, '');

    const matchedSrc =
      imageMap[lowerImg] ||
      imageMap[lowerBase] ||
      fallbackList[index]?.src ||
      '';

    const cleanAlt =
      cleanFileName
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()) || `Review ${index + 1}`;

    const rawUser = (row.user || '').trim();
    const userLabel =
      !rawUser ||
      rawUser.toLowerCase() === 'anonymus' ||
      rawUser.toLowerCase() === 'anonymous'
        ? 'Anonymous'
        : rawUser;

    const parsedRating = Number(row.rating);
    const rating =
      Number.isFinite(parsedRating) && parsedRating > 0 ? parsedRating : 5;

    return {
      id: index + 1,
      imgname: rawImg,
      src: matchedSrc,
      alt: cleanAlt,
      rating,
      user: userLabel,
      description: (row.description || '').trim()
    };
  });
}

/**
 * Sends booking details to the Python backend server, which reads
 * GMAIL_SENDER, GMAIL_APP_PASSWORD, and SALON_RECIPIENTS from Backend/.env
 * on the server so secrets and recipient addresses stay off the frontend.
 */
export async function submitAppointmentRequest(bookingData) {
  const response = await fetch(EMAIL_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bookingData)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Failed to send appointment email');
  }

  return {
    ok: true,
    recipients: Array.isArray(data.recipients)
      ? data.recipients.join(', ')
      : 'Salon Team'
  };
}
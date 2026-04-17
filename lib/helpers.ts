import { ExpressionStyle, MotionStyle, ProjectPayload, Scene } from './types';

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let index = 0; index < csvText.length; index += 1) {
    const char = csvText[index];
    const nextChar = csvText[index + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(cell);
      cell = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        index += 1;
      }

      row.push(cell);
      if (row.some((value) => value.trim() !== '')) {
        rows.push(row);
      }
      row = [];
      cell = '';
      continue;
    }

    cell += char;
  }

  if (cell !== '' || row.length > 0) {
    row.push(cell);
    if (row.some((value) => value.trim() !== '')) {
      rows.push(row);
    }
  }

  return rows;
}

export function titleFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const slug = decodeURIComponent(parsed.pathname.split('/').filter(Boolean).pop() || 'produk-affiliate');
    return slug
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase())
      .trim();
  } catch {
    return 'Produk Affiliate Pilihan';
  }
}

export function buildMotionPrompt(input: {
  productName: string;
  motionStyle: MotionStyle;
  expressionStyle: ExpressionStyle;
  subjectImageName?: string;
  productImageName?: string;
}) {
  const motionMap: Record<MotionStyle, string> = {
    'soft-showcase': 'melakukan gerakan kecil yang halus untuk memperlihatkan produk dari depan dan sedikit samping',
    'hand-detail': 'mengangkat tangan secara perlahan untuk menampilkan detail bahan, motif, atau tekstur produk',
    turntable: 'memutar badan sedikit ke kiri dan kanan secara halus agar produk terlihat utuh'
  };

  const expressionMap: Record<ExpressionStyle, string> = {
    'friendly-smile': 'ekspresi ramah dan senyum lembut',
    elegant: 'ekspresi tenang, elegan, dan premium',
    casual: 'ekspresi santai dan natural seperti review sehari-hari'
  };

  return `Gunakan gambar subjek${input.subjectImageName ? ` (${input.subjectImageName})` : ''} sebagai referensi utama wajah dan postur. Gunakan gambar produk${input.productImageName ? ` (${input.productImageName})` : ''} sebagai referensi utama item ${input.productName}. Buat adegan video affiliate dengan ${expressionMap[input.expressionStyle]} di latar sederhana dan pencahayaan bersih. Subjek mengenakan atau memegang produk secara natural, kemudian ${motionMap[input.motionStyle]}. Gerakan kamera lembut, fokus pada produk dan kenyamanan visual. Mulut subjek tetap diam, tidak berbicara, tidak lip sync, karena narasi menggunakan voice over terpisah. Hindari perubahan identitas wajah dan pastikan produk tampil jelas dalam frame.`;
}

export function buildScenes(productName: string): Scene[] {
  return [
    {
      id: 1,
      title: 'Hook',
      duration: 4,
      visual: `Tampilkan ${productName} dari angle terbaik dengan pembuka cepat dan bersih.`,
      narration: `${productName} ini kelihatan simple, tapi pas dipakai hasil tampilannya langsung naik kelas.`
    },
    {
      id: 2,
      title: 'Problem',
      duration: 5,
      visual: 'Tunjukkan pain point singkat yang relevan dengan target audiens.',
      narration: 'Kadang kita cari produk yang nyaman, tapi susah nemu yang bahannya enak dan tampilannya tetap bagus.'
    },
    {
      id: 3,
      title: 'Detail',
      duration: 6,
      visual: 'Fokus ke bahan, detail, dan fitting produk melalui gerakan kecil subjek.',
      narration: 'Produk ini enak dilihat, terasa nyaman, dan detailnya bikin kesan lebih rapi saat dipakai.'
    },
    {
      id: 4,
      title: 'CTA',
      duration: 4,
      visual: 'Tampilkan overlay promo dan ajakan klik link affiliate.',
      narration: 'Kalau mau cek harga, warna, dan review pembelinya, langsung klik link affiliate di bawah.'
    }
  ];
}

export function buildAffiliateScript(input: {
  productName: string;
  targetAudience: string;
  contentAngle: string;
  marketplace: string;
}) {
  const source = input.marketplace === 'tiktok' ? 'TikTok affiliate' : 'Shopee affiliate';
  return `Hook: ${input.productName} ini cocok buat ${input.targetAudience.toLowerCase()} yang suka gaya ${input.contentAngle.toLowerCase()}.

Problem: Banyak orang pengin produk yang tampil menarik, tapi tetap nyaman dipakai dan gampang direkomendasikan.

Detail: Di video ini, fokuskan visual pada bahan, bentuk, dan cara produk terlihat saat dipakai tanpa perlu subjek berbicara.

Benefit: Format seperti ini cocok untuk ${source} karena bisa pakai voice over terpisah, lebih stabil, dan lebih cepat dibuat.

CTA: Cek link affiliate untuk lihat harga, pilihan, dan review terbaru.`;
}

export function csvToProjects(csvText: string): Partial<ProjectPayload>[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((header) => header.trim().toLowerCase());

  return rows.slice(1).map((values) => {
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() || '';
    });
    return {
      marketplace: row.marketplace === 'tiktok' ? 'tiktok' : 'shopee',
      productName: row.productname || row.title || '',
      productUrl: row.producturl || '',
      affiliateLink: row.affiliatelink || '',
      targetAudience: row.targetaudience || '',
      contentAngle: row.contentangle || '',
      voiceStyle: row.voicestyle || '',
      ctaStyle: row.ctastyle || ''
    };
  });
}

export function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

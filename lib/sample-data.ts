import { ProjectPayload, ProjectTemplate, ScrapeResult, Scene } from './types';

export const defaultScrapeResult: ScrapeResult = {
  title: 'Mukena Navy Premium Motif Bunga',
  price: 'Rp159.000',
  rating: '4.9',
  sold: '2.3RB+',
  source: 'Shopee',
  summary: 'Mukena muslimah warna navy dengan kesan elegan, cocok untuk hadiah dan pemakaian harian.',
  tags: ['fashion muslim', 'mukena', 'soft sell', 'affiliate']
};

export const defaultScenes: Scene[] = [
  {
    id: 1,
    title: 'Hook',
    duration: 4,
    visual: 'Subjek tampil tenang sambil memakai produk, kamera medium shot dengan fokus pertama pada bentuk dan warna.',
    narration: 'Mukena ini kelihatan simpel, tapi pas dipakai jatuh bahannya cantik banget.'
  },
  {
    id: 2,
    title: 'Detail',
    duration: 6,
    visual: 'Subjek membuka sisi kain secara perlahan agar tekstur dan motif terlihat jelas.',
    narration: 'Bahannya ringan, adem, dan detail motifnya bikin tampilannya lebih elegan.'
  },
  {
    id: 3,
    title: 'Benefit',
    duration: 6,
    visual: 'Kamera full shot, subjek memutar badan sedikit untuk menunjukkan potongan produk secara utuh.',
    narration: 'Cocok dipakai sendiri atau dijadikan hadiah, tampil rapi tanpa terasa berat.'
  },
  {
    id: 4,
    title: 'CTA',
    duration: 4,
    visual: 'Close-up detail produk lalu tampilkan teks promo dan ajakan cek link.',
    narration: 'Kalau mau lihat harga dan detail lengkapnya, langsung cek link affiliate di bawah.'
  }
];

export const defaultProject: ProjectPayload = {
  marketplace: 'shopee',
  scrapeMode: 'product',
  productUrl: 'https://shopee.co.id/contoh-produk',
  affiliateLink: 'https://shopee.example/affiliate-link',
  productName: defaultScrapeResult.title,
  targetAudience: 'Wanita muslim Indonesia',
  contentAngle: 'Soft sell fashion muslim untuk TikTok affiliate',
  voiceStyle: 'Female Casual Indonesia',
  ctaStyle: 'Cek link di bawah',
  script: `Hook: Mukena ini kelihatan simpel, tapi pas dipakai jatuh bahannya cantik banget.\n\nDetail: Bahannya ringan, adem, dan detail motifnya bikin tampilannya lebih elegan.\n\nBenefit: Cocok dipakai sendiri atau dijadikan hadiah, tampil rapi tanpa terasa berat.\n\nCTA: Kalau mau lihat harga dan detail lengkapnya, langsung cek link affiliate di bawah.`,
  subjectPrompt:
    'Gunakan gambar subjek sebagai referensi utama wajah dan postur. Gunakan gambar produk sebagai referensi utama item yang dikenakan. Buat adegan affiliate dengan ekspresi ramah, latar sederhana, pencahayaan bersih, dan gerakan kecil untuk memperlihatkan produk. Subjek tidak berbicara dan tidak lip sync. Audio menggunakan voice over eksternal.',
  subjectImageName: 'subject-reference.png',
  productImageName: 'product-reference.png',
  scenes: defaultScenes,
  scrapeResult: defaultScrapeResult,
  productImages: ['front-view.jpg', 'detail-fabric.jpg', 'full-body.jpg'],
  assets: [
    { id: 'a1', name: 'subject-reference.png', kind: 'subject', sizeLabel: '420 KB' },
    { id: 'a2', name: 'product-reference.png', kind: 'product', sizeLabel: '365 KB' },
    { id: 'a3', name: 'front-view.jpg', kind: 'gallery', sizeLabel: '180 KB' }
  ],
  updatedAt: new Date().toISOString()
};

export const projectTemplates: ProjectTemplate[] = [
  {
    id: 'tpl-fashion-muslim',
    title: 'Fashion Muslim Soft Sell',
    niche: 'Fashion Muslim',
    angle: 'Bahan nyaman, jatuh kain elegan, cocok untuk hadiah',
    targetAudience: 'Wanita muslim Indonesia',
    motionStyle: 'turntable'
  },
  {
    id: 'tpl-home-viral',
    title: 'Produk Rumah Viral',
    niche: 'Home Living',
    angle: 'Barang viral yang bikin hidup lebih praktis',
    targetAudience: 'Ibu rumah tangga dan anak kos',
    motionStyle: 'hand-detail'
  },
  {
    id: 'tpl-beauty-demo',
    title: 'Beauty Demo Clean',
    niche: 'Beauty',
    angle: 'Hasil cepat kelihatan, cocok untuk konten before/after ringan',
    targetAudience: 'Perempuan 18-34',
    motionStyle: 'soft-showcase'
  }
];

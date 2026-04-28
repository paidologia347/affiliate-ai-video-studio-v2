# Affiliate AI Video Studio

Nama proyek: **Affiliate AI Video Studio V2**

Starter web app gratis untuk workflow **Shopee Affiliate** dan **TikTok Affiliate**.

V2 ini dibuat agar:
- bisa **jalan lokal dulu** tanpa layanan berbayar
- bisa **build** dengan stack ringan
- bisa dipakai sebagai basis kerja di **Codex OpenAI**
- tidak memaksa scraping agresif
- fokus ke workflow **voice over only** dan **subject tidak bicara**

## Fokus fitur
- Dashboard local-first
- Scraping demo aman untuk development
- Manual product input
- Script generator affiliate
- Subject + product motion prompt generator
- Import **JSON**
- Import **CSV**
- Export **JSON**
- Export **ZIP project package**
- Autosave ke browser localStorage

## Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- JSZip
- Lucide Icons

## Filosofi build
Project ini **sengaja sederhana** supaya Codex tidak tersesat.

Prinsip utama:
1. jalan lokal tanpa vendor berbayar
2. fitur inti dulu, bukan fitur ramai-ramai
3. hindari scraping produksi yang berisiko
4. utamakan input manual + adapter architecture
5. subjek tidak bicara, audio tetap voice over

## Jalankan lokal
```bash
npm install
npm run dev
```

Buka:
```bash
http://localhost:3000
```

## Cek build
```bash
npm run check
```

## Deploy
Target utama tetap:
- Vercel

Alternatif yang cocok untuk repo ini:
- Netlify, untuk flow Git-based yang mirip Vercel
- Render, untuk deploy sebagai Node server biasa
- Railway, untuk deploy full-stack Node dengan opsi standalone
- Fly.io, bila ingin deploy berbasis container / VM ringan
- Firebase App Hosting, bila ingin GitHub-to-deploy di ekosistem Google

Project ini sengaja dibuat agar **tetap bisa deploy tanpa API key**.

Catatan:
- ketersediaan free tier dan batas plan bisa berubah, jadi cek plan provider saat deploy
- route health check tersedia di `/api/health`

### Vercel
1. Push project ke GitHub.
2. Import repo ke Vercel.
3. Framework auto-detect: Next.js.
4. Deploy tanpa env tambahan.

### Netlify
Netlify mendukung App Router dan Route Handlers lewat adapter OpenNext otomatis.
1. Push project ke GitHub.
2. Import repo ke Netlify.
3. Build command: `npm run build`
4. Publish setting biarkan auto-detect.

### Render
Render paling sederhana kalau ingin pakai mode Node server standar.
1. Push project ke GitHub.
2. Buat `Web Service` baru di Render.
3. Build command: `npm install && npm run build`
4. Start command: `npm run start`

### Railway
Railway cocok jika nanti app ini berkembang ke database atau worker tambahan.
1. Push project ke GitHub atau deploy via CLI Railway.
2. Build command: `npm install && npm run build:standalone`
3. Start command: `node .next/standalone/server.js`
4. Jika perlu health check, arahkan ke `/api/health`.

### Fly.io
Fly.io cocok kalau kamu ingin kontrol lebih dekat ke Docker / VM.
1. Tambahkan `fly launch`.
2. Pakai build output standalone dengan `npm run build:standalone`.
3. Jalankan server dengan `node .next/standalone/server.js`.

### Firebase App Hosting
Firebase App Hosting cocok bila kamu nyaman dengan GitHub + Google Cloud backend.
1. Push project ke GitHub.
2. Hubungkan repo di Firebase App Hosting.
3. Deploy dari branch utama.

### Cloudflare
Cloudflare Workers juga mendukung Next.js lewat adapter OpenNext, tetapi repo ini belum dikonfigurasi khusus untuk adapter Cloudflare.
Jika ingin ke Cloudflare, tambahkan adapter `@opennextjs/cloudflare` dan workflow `wrangler`.

## Struktur penting
- `app/page.tsx` = UI utama
- `app/api/scrape/route.ts` = scraping demo aman
- `app/api/generate-script/route.ts` = generator script dan scene
- `app/api/generate-motion-prompt/route.ts` = generator prompt subjek + produk
- `app/api/project-template/route.ts` = unduh template project JSON
- `app/api/health/route.ts` = health check sederhana untuk deploy
- `components/*` = UI modular
- `lib/types.ts` = tipe data utama
- `lib/helpers.ts` = helper prompt, CSV parser, util
- `lib/sample-data.ts` = template dan data demo
- `CODEX_START_HERE.md` = jalur kerja tegas untuk Codex
- `CODEX_REVIEW_PROMPT.md` = prompt review + revisi untuk Codex
- `.env.example` = placeholder env bila nanti ingin integrasi tambahan

## Yang sudah siap
- build-ready structure
- import/export JSON
- import CSV dengan dukungan nilai ber-quote dan koma di dalam field
- export ZIP metadata project
- autosave browser
- template niche cepat
- prompt subject memakai / memegang produk dengan gerakan kecil
- mulut subjek tetap diam
- health endpoint sederhana untuk deploy checks

## Yang belum dibuat penuh
- login
- database
- storage server
- AI provider eksternal sungguhan
- render video final
- upload asset ke backend
- scraping produksi real-time

## Kenapa scraping dibuat demo
Agar project aman dipakai awal.

Untuk produksi, lebih aman pilih salah satu:
- input manual
- CSV import
- katalog resmi
- partner feed
- adapter legal yang kamu miliki izinnya

## Cara kerja subject + product
Workflow yang disarankan:
1. upload gambar subjek
2. upload gambar produk
3. generate prompt gerakan ringan
4. kirim prompt ke model image-to-video pilihanmu
5. tambahkan voice over terpisah
6. jangan pakai lip sync

## Format CSV yang didukung
Header minimal yang direkomendasikan:
```csv
marketplace,productName,productUrl,affiliateLink,targetAudience,contentAngle,voiceStyle,ctaStyle
shopee,Mukena Premium,https://shopee.co.id/xxx,https://affiliate.link/xxx,Wanita muslim Indonesia,Soft sell bahan adem,Female Casual Indonesia,Cek link di bawah
```

Contoh dengan tanda kutip bila ada koma di dalam field:
```csv
marketplace,productName,productUrl,affiliateLink,targetAudience,contentAngle,voiceStyle,ctaStyle
shopee,"Mukena Premium, Edisi Lebaran",https://shopee.co.id/xxx,https://affiliate.link/xxx,"Wanita muslim Indonesia, usia 20-40","Soft sell, fokus bahan adem",Female Casual Indonesia,Cek link di bawah
```

## Jalur kerja Codex
Sebelum mulai, minta Codex baca urut:
1. `README.md`
2. `CODEX_START_HERE.md`
3. `CODEX_REVIEW_PROMPT.md`

## Next upgrade yang cocok untuk V3
- Supabase optional
- storage optional
- batch import/export lebih kuat
- queue render
- analytics project
- adapter provider legal untuk ingestion produk

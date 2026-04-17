# CODEX START HERE

Tujuan file ini: menjaga Codex tetap fokus.

## Misi
Bangun project ini menjadi web app affiliate video workflow yang:
- bisa build
- bisa deploy
- tetap gratis / low-cost friendly
- tidak mengandalkan scraping agresif
- tetap usable untuk personal workflow

## Urutan kerja wajib
1. baca `README.md`
2. baca semua file di `app/`, `components/`, `lib/`
3. audit build blockers
4. jalankan typecheck/build
5. perbaiki error
6. baru tambah fitur
7. jalankan build lagi
8. update README bila ada perubahan nyata

## Fokus fitur
Wajib pertahankan:
- Shopee/TikTok affiliate workflow
- subject image + product image
- motion prompt generator
- subject tidak bicara
- voice over only
- JSON/CSV/ZIP workflow
- local-first fallback

## Larangan
- jangan hapus fallback lokal
- jangan ubah jadi project berat dan mahal
- jangan membuat dokumentasi palsu untuk fitur yang belum ada
- jangan membuat scraper agresif yang rawan melanggar aturan platform
- jangan menambah kompleksitas tanpa manfaat jelas

## Jika ingin menambah fitur besar
Prioritas aman:
1. validasi form
2. storage optional
3. database optional
4. batch import lebih baik
5. export package lebih lengkap
6. queue render lokal / mock yang jujur

## Definisi selesai
Project dianggap layak lanjut bila:
- `npm install` sukses
- `npm run check` sukses
- `npm run dev` jalan
- README tetap sinkron dengan kondisi codebase

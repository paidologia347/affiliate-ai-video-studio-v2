'use client';

import JSZip from 'jszip';
import {
  Clapperboard,
  Download,
  FileJson,
  Package2,
  ShoppingBag,
  Sparkles,
  Upload,
  Wand2,
  Workflow
} from 'lucide-react';
import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Field } from '@/components/Field';
import { FileBadge } from '@/components/FileBadge';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { TemplateCard } from '@/components/TemplateCard';
import { defaultProject, projectTemplates } from '@/lib/sample-data';
import { AssetItem, ExpressionStyle, MotionStyle, ProjectPayload, ProjectTemplate, ScrapeMode, ScrapeResult, Scene } from '@/lib/types';
import { csvToProjects, formatBytes } from '@/lib/helpers';

const STORAGE_KEY = 'affiliate-ai-video-studio-v2';

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function HomePage() {
  const csvRef = useRef<HTMLInputElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [marketplace, setMarketplace] = useState<ProjectPayload['marketplace']>(defaultProject.marketplace);
  const [scrapeMode, setScrapeMode] = useState<ScrapeMode>(defaultProject.scrapeMode);
  const [productUrl, setProductUrl] = useState(defaultProject.productUrl);
  const [affiliateLink, setAffiliateLink] = useState(defaultProject.affiliateLink);
  const [productName, setProductName] = useState(defaultProject.productName);
  const [targetAudience, setTargetAudience] = useState(defaultProject.targetAudience);
  const [contentAngle, setContentAngle] = useState(defaultProject.contentAngle);
  const [voiceStyle, setVoiceStyle] = useState(defaultProject.voiceStyle);
  const [ctaStyle, setCtaStyle] = useState(defaultProject.ctaStyle);
  const [script, setScript] = useState(defaultProject.script);
  const [scrapeResult, setScrapeResult] = useState<ScrapeResult>(defaultProject.scrapeResult);
  const [productImages, setProductImages] = useState<string[]>(defaultProject.productImages);
  const [scenes, setScenes] = useState<Scene[]>(defaultProject.scenes);
  const [subjectPrompt, setSubjectPrompt] = useState(defaultProject.subjectPrompt);
  const [subjectImageName, setSubjectImageName] = useState(defaultProject.subjectImageName);
  const [productImageName, setProductImageName] = useState(defaultProject.productImageName);
  const [motionStyle, setMotionStyle] = useState<MotionStyle>('soft-showcase');
  const [expressionStyle, setExpressionStyle] = useState<ExpressionStyle>('friendly-smile');
  const [assets, setAssets] = useState<AssetItem[]>(defaultProject.assets || []);
  const [importSummary, setImportSummary] = useState('Belum ada file impor.');
  const [busy, setBusy] = useState<string>('');
  const [status, setStatus] = useState<string>('V2 siap build. App berjalan lokal tanpa layanan berbayar.');

  const payload: ProjectPayload = useMemo(
    () => ({
      marketplace,
      scrapeMode,
      productUrl,
      affiliateLink,
      productName,
      targetAudience,
      contentAngle,
      voiceStyle,
      ctaStyle,
      script,
      subjectPrompt,
      subjectImageName,
      productImageName,
      scenes,
      scrapeResult,
      productImages,
      assets,
      updatedAt: new Date().toISOString()
    }),
    [affiliateLink, assets, contentAngle, ctaStyle, marketplace, productImageName, productImages, productName, productUrl, scenes, scrapeMode, scrapeResult, script, subjectImageName, subjectPrompt, targetAudience, voiceStyle]
  );

  useEffect(() => {
    setMounted(true);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as ProjectPayload;
      hydrateProject(saved);
      setStatus('Project terakhir berhasil dipulihkan dari browser lokal.');
    } catch {
      setStatus('Data lokal ditemukan tapi tidak valid, memakai data default.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [mounted, payload]);

  function hydrateProject(data: ProjectPayload) {
    setMarketplace(data.marketplace || 'shopee');
    setScrapeMode(data.scrapeMode || 'product');
    setProductUrl(data.productUrl || '');
    setAffiliateLink(data.affiliateLink || '');
    setProductName(data.productName || '');
    setTargetAudience(data.targetAudience || '');
    setContentAngle(data.contentAngle || '');
    setVoiceStyle(data.voiceStyle || '');
    setCtaStyle(data.ctaStyle || '');
    setScript(data.script || '');
    setSubjectPrompt(data.subjectPrompt || '');
    setSubjectImageName(data.subjectImageName || 'subject-reference.png');
    setProductImageName(data.productImageName || 'product-reference.png');
    setScenes(data.scenes || []);
    setScrapeResult(data.scrapeResult || defaultProject.scrapeResult);
    setProductImages(data.productImages || []);
    setAssets(data.assets || []);
  }

  const duration = scenes.reduce((sum, scene) => sum + scene.duration, 0);
  const renderReady = Boolean(script && subjectPrompt && scenes.length && subjectImageName && productImageName);

  async function runScrape() {
    setBusy('scrape');
    setStatus('Menjalankan scraping demo yang aman untuk penggunaan gratis.');
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productUrl, marketplace, scrapeMode })
      });
      if (!res.ok) throw new Error('Scrape gagal');
      const data = (await res.json()) as { scrapeResult: ScrapeResult; suggestedImages: string[] };
      setScrapeResult(data.scrapeResult);
      setProductName(data.scrapeResult.title);
      setProductImages(data.suggestedImages);
      setAssets((current) => [
        ...current.filter((item) => item.kind !== 'gallery'),
        ...data.suggestedImages.map((item, index) => ({ id: `gallery-${index}-${item}`, name: item, kind: 'gallery' as const, sizeLabel: 'Auto' }))
      ]);
      setStatus('Scrape demo selesai. Data produk berhasil diisi ke form.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Gagal scraping.');
    } finally {
      setBusy('');
    }
  }

  async function generateScript() {
    setBusy('script');
    setStatus('Membuat script affiliate dengan API lokal.');
    try {
      const res = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName, targetAudience, contentAngle, affiliateLink, marketplace, scrapeResult })
      });
      if (!res.ok) throw new Error('Generate script gagal');
      const data = (await res.json()) as { script: string; scenes: Scene[] };
      setScript(data.script);
      setScenes(data.scenes);
      setStatus('Script dan scene berhasil dibuat.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Gagal generate script.');
    } finally {
      setBusy('');
    }
  }

  async function generateMotionPrompt() {
    setBusy('motion');
    setStatus('Menyusun prompt subject + product tanpa lip sync.');
    try {
      const res = await fetch('/api/generate-motion-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName, motionStyle, expressionStyle, subjectImageName, productImageName })
      });
      if (!res.ok) throw new Error('Generate motion prompt gagal');
      const data = (await res.json()) as { prompt: string };
      setSubjectPrompt(data.prompt);
      setStatus('Prompt gerakan subjek berhasil dibuat.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Gagal membuat motion prompt.');
    } finally {
      setBusy('');
    }
  }

  function appendAsset(file: File, kind: AssetItem['kind']) {
    const nextAsset: AssetItem = {
      id: `${kind}-${file.name}-${file.lastModified}`,
      name: file.name,
      kind,
      sizeLabel: formatBytes(file.size)
    };
    setAssets((current) => [nextAsset, ...current.filter((item) => item.id !== nextAsset.id)]);
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>, mode: 'subject' | 'product') {
    const file = event.target.files?.[0];
    if (!file) return;
    appendAsset(file, mode);
    if (mode === 'subject') {
      setSubjectImageName(file.name);
      setStatus(`Gambar subjek dipilih: ${file.name}`);
    } else {
      setProductImageName(file.name);
      setStatus(`Gambar produk dipilih: ${file.name}`);
    }
  }

  function handleImportJson(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result)) as ProjectPayload;
        hydrateProject(data);
        setImportSummary(`JSON project diimpor dari ${file.name}`);
        setStatus(`Project diimpor dari ${file.name}`);
      } catch {
        setStatus('File JSON tidak valid.');
      }
    };
    reader.readAsText(file);
  }

  function handleImportCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rows = csvToProjects(String(reader.result));
      if (!rows.length) {
        setStatus('CSV kosong atau format tidak cocok.');
        return;
      }
      const first = rows[0];
      setMarketplace(first.marketplace || 'shopee');
      setProductName(first.productName || defaultProject.productName);
      setProductUrl(first.productUrl || defaultProject.productUrl);
      setAffiliateLink(first.affiliateLink || defaultProject.affiliateLink);
      setTargetAudience(first.targetAudience || defaultProject.targetAudience);
      setContentAngle(first.contentAngle || defaultProject.contentAngle);
      setVoiceStyle(first.voiceStyle || defaultProject.voiceStyle);
      setCtaStyle(first.ctaStyle || defaultProject.ctaStyle);
      setImportSummary(`CSV berhasil dibaca. ${rows.length} baris ditemukan, baris pertama dimuat ke editor.`);
      setStatus(`CSV ${file.name} berhasil diimpor.`);
    };
    reader.readAsText(file);
  }

  async function exportZip() {
    setBusy('zip');
    setStatus('Menyusun ZIP project lokal.');
    try {
      const zip = new JSZip();
      zip.file('project.json', JSON.stringify(payload, null, 2));
      zip.file('script.txt', script);
      zip.file('motion-prompt.txt', subjectPrompt);
      zip.file('assets-manifest.json', JSON.stringify(assets, null, 2));
      zip.file('README-PROJECT.txt', 'Gunakan project.json untuk import ulang ke dashboard. Tambahkan asset gambar asli ke folder images jika dibutuhkan.');
      const imageFolder = zip.folder('images');
      imageFolder?.file('subject-placeholder.txt', `Subject image: ${subjectImageName}`);
      imageFolder?.file('product-placeholder.txt', `Product image: ${productImageName}`);
      imageFolder?.file('autofetch-list.txt', productImages.join('\n'));
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob('affiliate-ai-project-v2.zip', blob);
      setStatus('ZIP project berhasil diekspor.');
    } catch {
      setStatus('Gagal membuat ZIP.');
    } finally {
      setBusy('');
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    downloadBlob('affiliate-ai-project-v2.json', blob);
    setStatus('JSON project berhasil diekspor.');
  }

  async function downloadTemplate() {
    const res = await fetch('/api/project-template');
    const data = (await res.json()) as ProjectPayload;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadBlob('affiliate-ai-template.json', blob);
    setStatus('Template project berhasil diunduh.');
  }

  function applyTemplate(template: ProjectTemplate) {
    setContentAngle(template.angle);
    setTargetAudience(template.targetAudience);
    setMotionStyle(template.motionStyle);
    setStatus(`Template ${template.title} diterapkan.`);
  }

  function resetProject() {
    hydrateProject(defaultProject);
    setMotionStyle('soft-showcase');
    setExpressionStyle('friendly-smile');
    setImportSummary('Editor dikembalikan ke template default.');
    setStatus('Project direset ke template default.');
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <div className="mb-6 rounded-[32px] bg-gradient-to-r from-orange-500 to-orange-400 p-6 text-white shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-orange-100">V2 deploy-ready starter</p>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl">Affiliate AI Video Studio</h1>
            <p className="mt-3 max-w-3xl text-orange-50">
              Web app local-first untuk Shopee dan TikTok affiliate: scraping demo aman, generator script, subject + product motion prompt, import CSV/JSON, export ZIP, dan autosave browser.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3 text-sm text-orange-50 backdrop-blur">
            Total durasi scene: <span className="font-semibold text-white">{duration} detik</span>
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <StatCard icon={ShoppingBag} label="Marketplace" value={marketplace === 'shopee' ? 'Shopee' : 'TikTok'} hint="Ganti sesuai sumber produk" />
        <StatCard icon={Workflow} label="Mode" value={scrapeMode} hint="Scraping aman / manual fallback" />
        <StatCard icon={Clapperboard} label="Scenes" value={String(scenes.length)} hint="Siap untuk voice over workflow" />
        <StatCard icon={Package2} label="Assets" value={String(assets.length)} hint={renderReady ? 'Minimal payload siap ekspor' : 'Lengkapi subject + product'} />
      </div>

      <div className="mb-6 rounded-2xl border border-orange-100 bg-orange-50 p-4 text-sm text-orange-900">{status}</div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <SectionCard title="Template cepat" description="Pilih niche awal supaya Codex atau kamu sendiri tidak mulai dari layar kosong.">
            <div className="grid gap-4 md:grid-cols-3">
              {projectTemplates.map((template) => (
                <TemplateCard key={template.id} template={template} onApply={applyTemplate} />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="1) Source & scraping" description="Gunakan scraping demo yang aman. Untuk produksi, tetap patuhi aturan platform dan pertimbangkan input manual atau katalog resmi.">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field label="Marketplace">
                <select value={marketplace} onChange={(e) => setMarketplace(e.target.value as ProjectPayload['marketplace'])} className="rounded-2xl border border-slate-300 px-4 py-3">
                  <option value="shopee">Shopee</option>
                  <option value="tiktok">TikTok</option>
                </select>
              </Field>
              <Field label="Scrape mode">
                <select value={scrapeMode} onChange={(e) => setScrapeMode(e.target.value as ScrapeMode)} className="rounded-2xl border border-slate-300 px-4 py-3">
                  <option value="product">Single product</option>
                  <option value="creator">Creator showcase</option>
                  <option value="trend">Trend discovery</option>
                </select>
              </Field>
              <Field label="Voice style">
                <input value={voiceStyle} onChange={(e) => setVoiceStyle(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
              <Field label="CTA style">
                <input value={ctaStyle} onChange={(e) => setCtaStyle(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label={`Product URL ${marketplace === 'shopee' ? 'Shopee' : 'TikTok Shop'}`} hint="Kalau tidak punya URL, isi manual saja di bagian script generator.">
                <input value={productUrl} onChange={(e) => setProductUrl(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
              <Field label="Affiliate link">
                <input value={affiliateLink} onChange={(e) => setAffiliateLink(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={runScrape} disabled={busy !== ''} className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60">
                <Sparkles size={18} /> {busy === 'scrape' ? 'Scraping...' : 'Run Scraping'}
              </button>
              <button onClick={resetProject} type="button" className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50">
                Reset Template
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold">Scrape result</h3>
                <div className="mt-3 space-y-2 text-sm text-slate-700">
                  <p><strong>Title:</strong> {scrapeResult.title}</p>
                  <p><strong>Price:</strong> {scrapeResult.price}</p>
                  <p><strong>Rating:</strong> {scrapeResult.rating}</p>
                  <p><strong>Sold:</strong> {scrapeResult.sold}</p>
                  <p><strong>Source:</strong> {scrapeResult.source}</p>
                  <p><strong>Summary:</strong> {scrapeResult.summary}</p>
                  <p><strong>Tags:</strong> {scrapeResult.tags.join(', ')}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold">Auto-fetch image list</h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                  {productImages.map((item) => (
                    <li key={item} className="rounded-xl border border-slate-200 bg-white px-3 py-2">{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="2) Script generator" description="Generate script dan scene tanpa perlu model lipsync. Audio nanti dipisah melalui voice over.">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Product name">
                <input value={productName} onChange={(e) => setProductName(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
              <Field label="Target audience">
                <input value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Content angle">
                <input value={contentAngle} onChange={(e) => setContentAngle(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={generateScript} disabled={busy !== ''} className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white disabled:opacity-60">
                <Wand2 size={18} /> {busy === 'script' ? 'Generating...' : 'Generate Script'}
              </button>
            </div>
            <div className="mt-4">
              <Field label="Script output">
                <textarea value={script} onChange={(e) => setScript(e.target.value)} rows={10} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
            </div>
          </SectionCard>

          <SectionCard title="3) Subject + product motion prompt" description="Upload gambar subjek dan gambar produk. AI menyusun prompt gerakan halus tanpa bibir bicara.">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Subject image" hint="Subjek cukup diam, gerakan kecil, audio tetap voice over.">
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'subject')} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
              <Field label="Product image">
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'product')} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field label="Selected subject image">
                <input value={subjectImageName} onChange={(e) => setSubjectImageName(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
              <Field label="Selected product image">
                <input value={productImageName} onChange={(e) => setProductImageName(e.target.value)} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
              <Field label="Motion style">
                <select value={motionStyle} onChange={(e) => setMotionStyle(e.target.value as MotionStyle)} className="rounded-2xl border border-slate-300 px-4 py-3">
                  <option value="soft-showcase">Soft showcase</option>
                  <option value="hand-detail">Hand detail</option>
                  <option value="turntable">Turn body slight</option>
                </select>
              </Field>
              <Field label="Expression style">
                <select value={expressionStyle} onChange={(e) => setExpressionStyle(e.target.value as ExpressionStyle)} className="rounded-2xl border border-slate-300 px-4 py-3">
                  <option value="friendly-smile">Friendly smile</option>
                  <option value="elegant">Elegant</option>
                  <option value="casual">Casual review</option>
                </select>
              </Field>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={generateMotionPrompt} disabled={busy !== ''} className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 font-semibold text-white disabled:opacity-60">
                <Sparkles size={18} /> {busy === 'motion' ? 'Generating...' : 'Generate Motion Prompt'}
              </button>
            </div>
            <div className="mt-4">
              <Field label="Generated motion prompt">
                <textarea value={subjectPrompt} onChange={(e) => setSubjectPrompt(e.target.value)} rows={8} className="rounded-2xl border border-slate-300 px-4 py-3" />
              </Field>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="4) Import & export" description="Semua export bisa dipakai tanpa layanan berbayar. ZIP berisi metadata, manifest asset, dan placeholder image folder." actions={<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Autosave browser aktif</span>}>
            <div className="grid gap-3">
              <label className="inline-flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <FileJson size={18} /> Import project JSON
                <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
              </label>
              <label className="inline-flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <Upload size={18} /> Import CSV product list
                <input ref={csvRef} type="file" accept=".csv,text/csv" onChange={handleImportCsv} className="hidden" />
              </label>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">{importSummary}</div>
              <div className="grid gap-3 md:grid-cols-2">
                <button onClick={exportJson} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 px-4 py-3 font-semibold text-slate-800 hover:bg-slate-50">
                  <Download size={18} /> Export JSON
                </button>
                <button onClick={exportZip} disabled={busy !== ''} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 font-semibold text-white disabled:opacity-60">
                  <Package2 size={18} /> {busy === 'zip' ? 'Exporting...' : 'Export ZIP'}
                </button>
              </div>
              <button onClick={downloadTemplate} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 font-semibold text-orange-700 hover:bg-orange-100">
                <Download size={18} /> Download template JSON
              </button>
            </div>
          </SectionCard>

          <SectionCard title="5) Asset manifest" description="Daftar file yang sudah masuk ke alur project. Saat ini file disimpan di browser state, bukan storage server.">
            <div className="grid gap-3">
              {assets.length ? assets.map((item) => <FileBadge key={item.id} item={item} />) : <p className="text-sm text-slate-500">Belum ada asset.</p>}
            </div>
          </SectionCard>

          <SectionCard title="6) Scene planner" description="Urutan scene hasil generator. Bisa diedit manual sebelum export.">
            <div className="space-y-3">
              {scenes.map((scene) => (
                <div key={scene.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-semibold text-slate-900">Scene {scene.id}: {scene.title}</h3>
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">{scene.duration} detik</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700"><strong>Visual:</strong> {scene.visual}</p>
                  <p className="mt-2 text-sm text-slate-700"><strong>Narasi:</strong> {scene.narration}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="7) Payload preview" description="Preview data yang akan dibawa ke backend atau pipeline render gratis lain seperti n8n, FFmpeg, atau Remotion.">
            <pre className="max-h-[600px] overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">{JSON.stringify(payload, null, 2)}</pre>
          </SectionCard>
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">V2 build checklist</h2>
            <p className="mt-1 text-sm text-slate-500">Cocok untuk dipakai di Codex sebagai basis perbaikan dan deploy Vercel.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-emerald-50 px-3 py-2 text-emerald-700">Next.js App Router</span>
            <span className="rounded-full bg-emerald-50 px-3 py-2 text-emerald-700">TypeScript</span>
            <span className="rounded-full bg-emerald-50 px-3 py-2 text-emerald-700">Local-first</span>
            <span className="rounded-full bg-emerald-50 px-3 py-2 text-emerald-700">CSV/JSON/ZIP</span>
          </div>
        </div>
      </div>
    </main>
  );
}

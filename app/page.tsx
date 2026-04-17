'use client';

import JSZip from 'jszip';
import {
  Check,
  Clapperboard,
  Copy,
  Download,
  FileJson,
  ImageIcon,
  Package2,
  Settings,
  ShoppingBag,
  Sparkles,
  Upload,
  Wand2,
  Workflow,
  type LucideIcon
} from 'lucide-react';
import { ChangeEvent, startTransition, useEffect, useMemo, useState } from 'react';
import { Field } from '@/components/Field';
import { FileBadge } from '@/components/FileBadge';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { TemplateCard } from '@/components/TemplateCard';
import { defaultProject, projectTemplates } from '@/lib/sample-data';
import { AssetItem, ExpressionStyle, MotionStyle, ProjectPayload, ProjectTemplate, ScrapeMode, ScrapeResult, Scene } from '@/lib/types';
import { csvToProjects, formatBytes } from '@/lib/helpers';

const STORAGE_KEY = 'affiliate-ai-video-studio-v2';
const SETTINGS_STORAGE_KEY = 'affiliate-ai-video-studio-v2-settings';
const FIELD_CLASS =
  'rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100';
const TEXTAREA_CLASS = `${FIELD_CLASS} min-h-[140px]`;

type WorkspaceView = 'dashboard' | 'product' | 'script' | 'visual' | 'library' | 'settings';

type LocalSettings = {
  openAiKey: string;
  openRouterKey: string;
  replicateKey: string;
  defaultModel: string;
  baseUrl: string;
  notes: string;
};

const defaultSettings: LocalSettings = {
  openAiKey: '',
  openRouterKey: '',
  replicateKey: '',
  defaultModel: 'gpt-5-mini',
  baseUrl: '',
  notes: ''
};

const menuItems: Array<{
  id: WorkspaceView;
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  { id: 'dashboard', label: 'Dashboard', description: 'Ringkasan dan template cepat', icon: Workflow },
  { id: 'product', label: 'Produk', description: 'Link, scrape, dan hasil produk', icon: ShoppingBag },
  { id: 'script', label: 'Script', description: 'Naskah, scene, dan CTA', icon: Clapperboard },
  { id: 'visual', label: 'Visual', description: 'Gambar subjek dan prompt gerak', icon: Sparkles },
  { id: 'library', label: 'Library', description: 'Import, export, asset, payload', icon: Package2 },
  { id: 'settings', label: 'Pengaturan', description: 'API key lokal dan konfigurasi', icon: Settings }
];

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function maskSecret(value: string) {
  if (!value) return 'Belum diisi';
  if (value.length <= 8) return value;
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [activeView, setActiveView] = useState<WorkspaceView>('dashboard');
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
  const [localSettings, setLocalSettings] = useState<LocalSettings>(defaultSettings);
  const [copiedField, setCopiedField] = useState('');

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
  const configuredKeyCount = useMemo(
    () => [localSettings.openAiKey, localSettings.openRouterKey, localSettings.replicateKey].filter(Boolean).length,
    [localSettings.openAiKey, localSettings.openRouterKey, localSettings.replicateKey]
  );
  const settingsSnippet = useMemo(
    () =>
      [
        `OPENAI_API_KEY=${localSettings.openAiKey}`,
        `OPENROUTER_API_KEY=${localSettings.openRouterKey}`,
        `REPLICATE_API_TOKEN=${localSettings.replicateKey}`,
        `AI_MODEL=${localSettings.defaultModel}`,
        `AI_BASE_URL=${localSettings.baseUrl}`
      ].join('\n'),
    [localSettings.baseUrl, localSettings.defaultModel, localSettings.openAiKey, localSettings.openRouterKey, localSettings.replicateKey]
  );
  const activeMenu = menuItems.find((item) => item.id === activeView) || menuItems[0];

  useEffect(() => {
    setMounted(true);
    const notes: string[] = [];
    const rawProject = window.localStorage.getItem(STORAGE_KEY);
    if (rawProject) {
      try {
        const saved = JSON.parse(rawProject) as ProjectPayload;
        hydrateProject(saved);
        notes.push('Project terakhir berhasil dipulihkan dari browser lokal.');
      } catch {
        notes.push('Data project lokal tidak valid, memakai data default.');
      }
    }

    const rawSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (rawSettings) {
      try {
        const savedSettings = JSON.parse(rawSettings) as Partial<LocalSettings>;
        setLocalSettings({ ...defaultSettings, ...savedSettings });
        notes.push('Pengaturan API lokal ikut dipulihkan.');
      } catch {
        notes.push('Pengaturan API lokal rusak dan dikembalikan ke default.');
      }
    }

    if (notes.length) {
      setStatus(notes.join(' '));
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [mounted, payload]);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(localSettings));
  }, [localSettings, mounted]);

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

  function switchView(view: WorkspaceView) {
    startTransition(() => {
      setActiveView(view);
    });
  }

  function updateSetting(key: keyof LocalSettings, value: string) {
    setLocalSettings((current) => ({
      ...current,
      [key]: value
    }));
  }

  async function copyText(label: string, value: string) {
    if (!value.trim()) {
      setStatus(`${label} masih kosong.`);
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setStatus(`${label} berhasil disalin.`);
    } catch {
      setStatus('Clipboard diblokir browser. Kamu masih bisa copy manual dari field.');
    }
  }

  async function pasteSetting(key: keyof LocalSettings, label: string) {
    if (!navigator.clipboard?.readText) {
      setStatus('Browser ini belum mendukung paste otomatis dari clipboard.');
      return;
    }

    try {
      const value = await navigator.clipboard.readText();
      updateSetting(key, value);
      setStatus(`${label} berhasil ditempel dari clipboard.`);
    } catch {
      setStatus('Izin membaca clipboard ditolak. Paste manual tetap bisa dipakai.');
    }
  }

  function clearSetting(key: keyof LocalSettings, label: string) {
    updateSetting(key, '');
    setStatus(`${label} dikosongkan.`);
  }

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
    switchView('product');
    setStatus(`Template ${template.title} diterapkan.`);
  }

  function resetProject() {
    hydrateProject(defaultProject);
    setMotionStyle('soft-showcase');
    setExpressionStyle('friendly-smile');
    setImportSummary('Editor dikembalikan ke template default.');
    setStatus('Project direset ke template default.');
  }

  function renderDashboardView() {
    return (
      <>
        <SectionCard title="Mulai cepat" description="Pilih template lebih dulu, lalu pindah ke menu Produk untuk scrape atau input manual.">
          <div className="grid gap-4 md:grid-cols-3">
            {projectTemplates.map((template) => (
              <TemplateCard key={template.id} template={template} onApply={applyTemplate} />
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Alur kerja" description="Versi sederhana ini dibuat supaya kamu bisa berpindah menu tanpa scroll panjang.">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">1. Produk</p>
              <p className="mt-3 text-base font-semibold text-slate-900">Masukkan link, scrape demo, atau isi detail manual.</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">2. Script</p>
              <p className="mt-3 text-base font-semibold text-slate-900">Generate naskah dan cek scene sebelum diekspor.</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">3. Visual &amp; library</p>
              <p className="mt-3 text-base font-semibold text-slate-900">Tambahkan prompt gerak, asset, lalu export JSON atau ZIP.</p>
            </div>
          </div>
        </SectionCard>
      </>
    );
  }

  function renderProductView() {
    return (
      <>
        <SectionCard title="Sumber produk" description="Gunakan scraping demo yang aman atau isi manual kalau belum punya link final.">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Field label="Marketplace">
              <select value={marketplace} onChange={(e) => setMarketplace(e.target.value as ProjectPayload['marketplace'])} className={FIELD_CLASS}>
                <option value="shopee">Shopee</option>
                <option value="tiktok">TikTok</option>
              </select>
            </Field>
            <Field label="Scrape mode">
              <select value={scrapeMode} onChange={(e) => setScrapeMode(e.target.value as ScrapeMode)} className={FIELD_CLASS}>
                <option value="product">Single product</option>
                <option value="creator">Creator showcase</option>
                <option value="trend">Trend discovery</option>
              </select>
            </Field>
            <Field label="Voice style">
              <input value={voiceStyle} onChange={(e) => setVoiceStyle(e.target.value)} className={FIELD_CLASS} />
            </Field>
            <Field label="CTA style">
              <input value={ctaStyle} onChange={(e) => setCtaStyle(e.target.value)} className={FIELD_CLASS} />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label={`Product URL ${marketplace === 'shopee' ? 'Shopee' : 'TikTok Shop'}`} hint="Kalau kosong, lanjutkan manual di form produk di bawah.">
              <input value={productUrl} onChange={(e) => setProductUrl(e.target.value)} className={FIELD_CLASS} />
            </Field>
            <Field label="Affiliate link">
              <input value={affiliateLink} onChange={(e) => setAffiliateLink(e.target.value)} className={FIELD_CLASS} />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Field label="Nama produk">
              <input value={productName} onChange={(e) => setProductName(e.target.value)} className={FIELD_CLASS} />
            </Field>
            <Field label="Target audience">
              <input value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className={FIELD_CLASS} />
            </Field>
            <Field label="Content angle">
              <input value={contentAngle} onChange={(e) => setContentAngle(e.target.value)} className={FIELD_CLASS} />
            </Field>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={runScrape}
              disabled={busy !== ''}
              className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              <Sparkles size={18} /> {busy === 'scrape' ? 'Scraping...' : 'Run Scraping'}
            </button>
            <button onClick={resetProject} type="button" className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50">
              Reset Template
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Hasil scrape dan image list" description="Cek dulu hasil ringkasan produk sebelum lanjut ke script.">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-semibold text-slate-900">Scrape result</h3>
              <div className="mt-4 space-y-2 text-sm text-slate-700">
                <p><strong>Title:</strong> {scrapeResult.title}</p>
                <p><strong>Price:</strong> {scrapeResult.price}</p>
                <p><strong>Rating:</strong> {scrapeResult.rating}</p>
                <p><strong>Sold:</strong> {scrapeResult.sold}</p>
                <p><strong>Source:</strong> {scrapeResult.source}</p>
                <p><strong>Summary:</strong> {scrapeResult.summary}</p>
                <p><strong>Tags:</strong> {scrapeResult.tags.join(', ')}</p>
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-semibold text-slate-900">Auto-fetch image list</h3>
              <div className="mt-4 grid gap-2">
                {productImages.length ? productImages.map((item) => <div key={item} className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-700">{item}</div>) : <p className="text-sm text-slate-500">Belum ada image list.</p>}
              </div>
            </div>
          </div>
        </SectionCard>
      </>
    );
  }

  function renderScriptView() {
    return (
      <>
        <SectionCard title="Script generator" description="Buat naskah voice over dan scene dengan satu panel kerja yang ringkas.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Product name">
              <input value={productName} onChange={(e) => setProductName(e.target.value)} className={FIELD_CLASS} />
            </Field>
            <Field label="Target audience">
              <input value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className={FIELD_CLASS} />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Content angle">
              <input value={contentAngle} onChange={(e) => setContentAngle(e.target.value)} className={FIELD_CLASS} />
            </Field>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={generateScript}
              disabled={busy !== ''}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white disabled:opacity-60"
            >
              <Wand2 size={18} /> {busy === 'script' ? 'Generating...' : 'Generate Script'}
            </button>
            <button type="button" onClick={() => switchView('visual')} className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 px-5 py-3 font-semibold text-slate-800">
              Lanjut ke Visual
            </button>
          </div>
          <div className="mt-4">
            <Field label="Script output">
              <textarea value={script} onChange={(e) => setScript(e.target.value)} rows={10} className={TEXTAREA_CLASS} />
            </Field>
          </div>
        </SectionCard>

        <SectionCard title="Scene planner" description="Scene hasil generator tetap terlihat rapi dan mudah dipindai.">
          <div className="space-y-3">
            {scenes.map((scene) => (
              <div key={scene.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-semibold text-slate-900">Scene {scene.id}: {scene.title}</h3>
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">{scene.duration} detik</span>
                </div>
                <p className="mt-3 text-sm text-slate-700"><strong>Visual:</strong> {scene.visual}</p>
                <p className="mt-2 text-sm text-slate-700"><strong>Narasi:</strong> {scene.narration}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </>
    );
  }

  function renderVisualView() {
    return (
      <>
        <SectionCard title="Subject + product motion prompt" description="Upload gambar, pilih gaya, lalu generate prompt tanpa lip sync.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Subject image" hint="Subjek cukup diam. Audio tetap voice over eksternal.">
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'subject')} className={FIELD_CLASS} />
            </Field>
            <Field label="Product image">
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'product')} className={FIELD_CLASS} />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Field label="Selected subject image">
              <input value={subjectImageName} onChange={(e) => setSubjectImageName(e.target.value)} className={FIELD_CLASS} />
            </Field>
            <Field label="Selected product image">
              <input value={productImageName} onChange={(e) => setProductImageName(e.target.value)} className={FIELD_CLASS} />
            </Field>
            <Field label="Motion style">
              <select value={motionStyle} onChange={(e) => setMotionStyle(e.target.value as MotionStyle)} className={FIELD_CLASS}>
                <option value="soft-showcase">Soft showcase</option>
                <option value="hand-detail">Hand detail</option>
                <option value="turntable">Turn body slight</option>
              </select>
            </Field>
            <Field label="Expression style">
              <select value={expressionStyle} onChange={(e) => setExpressionStyle(e.target.value as ExpressionStyle)} className={FIELD_CLASS}>
                <option value="friendly-smile">Friendly smile</option>
                <option value="elegant">Elegant</option>
                <option value="casual">Casual review</option>
              </select>
            </Field>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={generateMotionPrompt}
              disabled={busy !== ''}
              className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 font-semibold text-white disabled:opacity-60"
            >
              <Sparkles size={18} /> {busy === 'motion' ? 'Generating...' : 'Generate Motion Prompt'}
            </button>
            <button type="button" onClick={() => switchView('library')} className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 px-5 py-3 font-semibold text-slate-800">
              Buka Library
            </button>
          </div>

          <div className="mt-4">
            <Field label="Generated motion prompt">
              <textarea value={subjectPrompt} onChange={(e) => setSubjectPrompt(e.target.value)} rows={8} className={TEXTAREA_CLASS} />
            </Field>
          </div>
        </SectionCard>

        <SectionCard title="Checklist visual" description="Ringkasan cepat sebelum prompt dibawa ke tool render lain.">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <ImageIcon className="text-orange-500" size={22} />
              <p className="mt-3 text-sm text-slate-500">Subject</p>
              <p className="mt-1 font-semibold text-slate-900">{subjectImageName}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <ImageIcon className="text-orange-500" size={22} />
              <p className="mt-3 text-sm text-slate-500">Product</p>
              <p className="mt-1 font-semibold text-slate-900">{productImageName}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <Sparkles className="text-orange-500" size={22} />
              <p className="mt-3 text-sm text-slate-500">Prompt ready</p>
              <p className="mt-1 font-semibold text-slate-900">{subjectPrompt ? 'Sudah ada prompt' : 'Belum digenerate'}</p>
            </div>
          </div>
        </SectionCard>
      </>
    );
  }

  function renderLibraryView() {
    return (
      <>
        <SectionCard title="Import & export" description="Semua file tetap bisa dikelola dari satu menu library yang ringkas.">
          <div className="grid gap-3">
            <label className="inline-flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <FileJson size={18} /> Import project JSON
              <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
            </label>
            <label className="inline-flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <Upload size={18} /> Import CSV product list
              <input type="file" accept=".csv,text/csv" onChange={handleImportCsv} className="hidden" />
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

        <SectionCard title="Asset manifest" description="Daftar asset tetap ada di browser lokal dan ikut masuk ke manifest export.">
          <div className="grid gap-3">
            {assets.length ? assets.map((item) => <FileBadge key={item.id} item={item} />) : <p className="text-sm text-slate-500">Belum ada asset.</p>}
          </div>
        </SectionCard>

        <SectionCard title="Payload preview" description="Preview payload untuk backend, n8n, FFmpeg, atau pipeline render lain.">
          <pre className="max-h-[600px] overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">{JSON.stringify(payload, null, 2)}</pre>
        </SectionCard>
      </>
    );
  }

  function renderSettingsView() {
    return (
      <>
        <SectionCard title="API key lokal" description="Field ini sengaja bisa paste dan copy langsung dari halaman. Data hanya disimpan di browser ini.">
          <div className="grid gap-4">
            {[
              { key: 'openAiKey', label: 'OPENAI_API_KEY', value: localSettings.openAiKey },
              { key: 'openRouterKey', label: 'OPENROUTER_API_KEY', value: localSettings.openRouterKey },
              { key: 'replicateKey', label: 'REPLICATE_API_TOKEN', value: localSettings.replicateKey }
            ].map((item) => (
              <div key={item.key} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                    <p className="mt-1 text-xs text-slate-500">Preview: {maskSecret(item.value)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => pasteSetting(item.key as keyof LocalSettings, item.label)}
                      className="rounded-2xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      Paste
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(item.label, item.value)}
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      {copiedField === item.label ? <Check size={14} /> : <Copy size={14} />}
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => clearSetting(item.key as keyof LocalSettings, item.label)}
                      className="rounded-2xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <textarea
                  value={item.value}
                  onChange={(e) => updateSetting(item.key as keyof LocalSettings, e.target.value)}
                  rows={3}
                  spellCheck={false}
                  className={`${TEXTAREA_CLASS} mt-4`}
                />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Preset model" description="Gunakan field ini untuk menyimpan model default atau base URL yang sering dipakai.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Default model">
              <input value={localSettings.defaultModel} onChange={(e) => updateSetting('defaultModel', e.target.value)} className={FIELD_CLASS} spellCheck={false} />
            </Field>
            <Field label="Base URL">
              <input value={localSettings.baseUrl} onChange={(e) => updateSetting('baseUrl', e.target.value)} className={FIELD_CLASS} spellCheck={false} />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Catatan lokal">
              <textarea value={localSettings.notes} onChange={(e) => updateSetting('notes', e.target.value)} rows={5} className={TEXTAREA_CLASS} />
            </Field>
          </div>
        </SectionCard>

        <SectionCard title="Snippet siap copy" description="Kalau mau ditempel ke `.env` atau notes, cukup copy dari panel ini.">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => copyText('Snippet .env', settingsSnippet)}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            >
              <Copy size={16} /> Copy snippet
            </button>
          </div>
          <textarea readOnly value={settingsSnippet} rows={8} spellCheck={false} className={`${TEXTAREA_CLASS} mt-4 bg-slate-950 text-slate-100`} />
        </SectionCard>
      </>
    );
  }

  function renderActiveView() {
    if (activeView === 'product') return renderProductView();
    if (activeView === 'script') return renderScriptView();
    if (activeView === 'visual') return renderVisualView();
    if (activeView === 'library') return renderLibraryView();
    if (activeView === 'settings') return renderSettingsView();
    return renderDashboardView();
  }

  return (
    <main className="min-h-screen bg-[#f4efe7]">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
        <div className="rounded-[32px] border border-orange-200 bg-[#fff9f1] p-6 shadow-card md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm uppercase tracking-[0.24em] text-orange-600">Local-first affiliate workspace</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-900 md:text-4xl">Affiliate AI Video Studio</h1>
              <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">
                Tampilan sekarang dirapikan menjadi menu kerja yang bisa dipilih. Semua flow utama tetap ada: scrape demo, generator script, motion prompt, import JSON/CSV, export ZIP, dan autosave browser.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl border border-orange-100 bg-white px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Scenes</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{scenes.length}</p>
                <p className="mt-1 text-sm text-slate-500">{duration} detik total</p>
              </div>
              <div className="rounded-3xl border border-orange-100 bg-white px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Assets</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{assets.length}</p>
                <p className="mt-1 text-sm text-slate-500">{renderReady ? 'Siap diekspor' : 'Lengkapi visual'}</p>
              </div>
              <div className="rounded-3xl border border-orange-100 bg-white px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-500">API Keys</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{configuredKeyCount}</p>
                <p className="mt-1 text-sm text-slate-500">Disimpan lokal</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Menu kerja</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {menuItems.map((item) => {
                  const active = activeView === item.id;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchView(item.id)}
                      className={`flex items-start gap-3 rounded-3xl border px-4 py-4 text-left transition ${
                        active
                          ? 'border-orange-300 bg-orange-50 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:bg-orange-50/60'
                      }`}
                    >
                      <span className={`rounded-2xl p-3 ${active ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                        <Icon size={18} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold">{item.label}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">{item.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Snapshot</p>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Produk aktif</p>
                  <p className="mt-1 font-semibold text-slate-900">{productName || 'Belum diisi'}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Marketplace</p>
                  <p className="mt-1 font-semibold capitalize text-slate-900">{marketplace}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Status render</p>
                  <p className="mt-1 font-semibold text-slate-900">{renderReady ? 'Prompt siap' : 'Masih perlu dilengkapi'}</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Aksi cepat</p>
              <div className="mt-4 grid gap-2">
                <button
                  type="button"
                  onClick={generateScript}
                  disabled={busy !== ''}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <Wand2 size={16} /> {busy === 'script' ? 'Generating...' : 'Generate Script'}
                </button>
                <button
                  type="button"
                  onClick={exportZip}
                  disabled={busy !== ''}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 disabled:opacity-60"
                >
                  <Package2 size={16} /> {busy === 'zip' ? 'Exporting...' : 'Export ZIP'}
                </button>
                <button
                  type="button"
                  onClick={() => switchView('settings')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-700"
                >
                  <Settings size={16} /> Buka Pengaturan
                </button>
              </div>
            </div>
          </aside>

          <section className="space-y-6">
            <div className="rounded-3xl border border-orange-100 bg-orange-50 px-5 py-4 text-sm text-orange-900 shadow-sm">{status}</div>

            <SectionCard
              title={activeMenu.label}
              description={activeMenu.description}
              actions={<span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">Autosave browser aktif</span>}
            >
              <div className="grid gap-4 md:grid-cols-4">
                <StatCard icon={ShoppingBag} label="Marketplace" value={marketplace === 'shopee' ? 'Shopee' : 'TikTok'} hint="Sumber produk aktif" />
                <StatCard icon={Workflow} label="Mode" value={scrapeMode} hint="Mode scrape saat ini" />
                <StatCard icon={Clapperboard} label="Scenes" value={String(scenes.length)} hint="Urutan video aktif" />
                <StatCard icon={Package2} label="Assets" value={String(assets.length)} hint="Masuk ke manifest lokal" />
              </div>
            </SectionCard>

            {renderActiveView()}
          </section>
        </div>
      </div>
    </main>
  );
}

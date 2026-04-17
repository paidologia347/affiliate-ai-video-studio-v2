export type Marketplace = 'shopee' | 'tiktok';
export type ScrapeMode = 'product' | 'creator' | 'trend';
export type MotionStyle = 'soft-showcase' | 'hand-detail' | 'turntable';
export type ExpressionStyle = 'friendly-smile' | 'elegant' | 'casual';

export type ScrapeResult = {
  title: string;
  price: string;
  rating: string;
  sold: string;
  source: string;
  summary: string;
  tags: string[];
};

export type Scene = {
  id: number;
  title: string;
  duration: number;
  visual: string;
  narration: string;
};

export type AssetItem = {
  id: string;
  name: string;
  kind: 'subject' | 'product' | 'gallery';
  preview?: string;
  sizeLabel: string;
};

export type ProjectPayload = {
  marketplace: Marketplace;
  scrapeMode: ScrapeMode;
  productUrl: string;
  affiliateLink: string;
  productName: string;
  targetAudience: string;
  contentAngle: string;
  voiceStyle: string;
  ctaStyle: string;
  script: string;
  subjectPrompt: string;
  subjectImageName: string;
  productImageName: string;
  scenes: Scene[];
  scrapeResult: ScrapeResult;
  productImages: string[];
  assets?: AssetItem[];
  updatedAt?: string;
};

export type ProjectTemplate = {
  id: string;
  title: string;
  niche: string;
  angle: string;
  targetAudience: string;
  motionStyle: MotionStyle;
};

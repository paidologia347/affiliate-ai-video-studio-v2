import { NextRequest, NextResponse } from 'next/server';
import { titleFromUrl } from '@/lib/helpers';
import { Marketplace, ScrapeMode } from '@/lib/types';

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    productUrl?: string;
    marketplace?: Marketplace;
    scrapeMode?: ScrapeMode;
  };

  const title = titleFromUrl(body.productUrl || '');
  const source = body.marketplace === 'tiktok' ? 'TikTok Shop' : 'Shopee';
  const modeLabel = body.scrapeMode === 'creator' ? 'creator showcase' : body.scrapeMode === 'trend' ? 'trend discovery' : 'single product';

  return NextResponse.json({
    scrapeResult: {
      title,
      price: body.marketplace === 'tiktok' ? 'Rp129.000' : 'Rp159.000',
      rating: body.marketplace === 'tiktok' ? '4.8' : '4.9',
      sold: body.marketplace === 'tiktok' ? '4.1RB+' : '2.3RB+',
      source,
      summary: `Hasil scrape demo untuk ${modeLabel}. Ubah ke scraper produksi hanya jika kamu punya izin dan mematuhi kebijakan platform.`,
      tags: [source.toLowerCase(), 'affiliate', 'demo', modeLabel]
    },
    suggestedImages: ['front-view.jpg', 'detail-closeup.jpg', 'full-body-showcase.jpg']
  });
}

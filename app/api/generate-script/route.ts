import { NextRequest, NextResponse } from 'next/server';
import { buildAffiliateScript, buildScenes } from '@/lib/helpers';
import { ScrapeResult } from '@/lib/types';

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    productName?: string;
    targetAudience?: string;
    contentAngle?: string;
    affiliateLink?: string;
    marketplace?: string;
    scrapeResult?: ScrapeResult;
  };

  const productName = body.productName || body.scrapeResult?.title || 'Produk Affiliate';
  const script = buildAffiliateScript({
    productName,
    targetAudience: body.targetAudience || 'Audiens Indonesia',
    contentAngle: body.contentAngle || 'Soft sell',
    marketplace: body.marketplace || 'shopee'
  });

  return NextResponse.json({ script, scenes: buildScenes(productName) });
}

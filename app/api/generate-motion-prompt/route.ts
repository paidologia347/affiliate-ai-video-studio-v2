import { NextRequest, NextResponse } from 'next/server';
import { buildMotionPrompt } from '@/lib/helpers';
import { ExpressionStyle, MotionStyle } from '@/lib/types';

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    productName?: string;
    motionStyle?: MotionStyle;
    expressionStyle?: ExpressionStyle;
    subjectImageName?: string;
    productImageName?: string;
  };

  const prompt = buildMotionPrompt({
    productName: body.productName || 'produk affiliate',
    motionStyle: body.motionStyle || 'soft-showcase',
    expressionStyle: body.expressionStyle || 'friendly-smile',
    subjectImageName: body.subjectImageName,
    productImageName: body.productImageName
  });

  return NextResponse.json({ prompt });
}

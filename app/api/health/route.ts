import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    app: 'affiliate-ai-video-studio',
    timestamp: new Date().toISOString()
  });
}

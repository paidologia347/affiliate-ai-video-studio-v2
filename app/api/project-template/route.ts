import { NextResponse } from 'next/server';
import { defaultProject } from '@/lib/sample-data';

export async function GET() {
  return NextResponse.json(defaultProject);
}

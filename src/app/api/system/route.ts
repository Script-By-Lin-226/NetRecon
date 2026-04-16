import { NextResponse } from 'next/server';
import { getOS, getShellPrompt } from '@/lib/os-utils';
import os from 'os';

export async function GET() {
  return NextResponse.json({
    os: getOS(),
    prompt: getShellPrompt(),
    platform: os.platform(),
    release: os.release(),
    hostname: os.hostname(),
  });
}

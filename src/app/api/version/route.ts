import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Version of the live deployment, compared by UpdatePrompt with its own.
export function GET() {
  return NextResponse.json({ version: process.env.VERCEL_GIT_COMMIT_SHA ?? 'dev' }, { headers: { 'Cache-Control': 'no-store' } })
}

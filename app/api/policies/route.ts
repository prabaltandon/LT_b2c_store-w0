import { NextResponse } from 'next/server'
import { getPolicies } from '@/lib/db-queries'

export async function GET() {
  try {
    const policies = await getPolicies()
    return NextResponse.json(policies, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    })
  } catch (error) {
    console.error('[Policies API] Error:', error)
    return NextResponse.json({ error: 'Failed to fetch policies' }, { status: 500 })
  }
}

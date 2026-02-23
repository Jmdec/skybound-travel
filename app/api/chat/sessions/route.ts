// ─────────────────────────────────────────────────────────────
// app/api/chat/sessions/route.ts
// ─────────────────────────────────────────────────────────────
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const API = process.env.NEXT_PUBLIC_API_URL

async function getToken(request: Request): Promise<string | null> {
  // 1. Check Authorization header forwarded from the client
  const authHeader = request.headers.get('Authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.slice(7)

  // 2. Fall back to cookie (httpOnly Sanctum token)
  const cookieStore = await cookies()
  return (
    cookieStore.get('travel_auth_session')?.value ??
    cookieStore.get('auth_token')?.value ??
    cookieStore.get('token')?.value ??
    null
  )
}

export async function GET(request: Request) {
  const token = await getToken(request)
  const res = await fetch(`${API}/api/chat/sessions`, {
    headers: {
      Authorization: `Bearer ${token ?? ''}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
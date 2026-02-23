// app/api/chat/history/[sessionId]/route.ts
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const API = process.env.NEXT_PUBLIC_API_URL

export async function GET(
  request: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  // ✅ Next.js 15 requires awaiting params
  const { sessionId } = await context.params

  const cookieStore = await cookies()

  // Try every possible token location
  const cookieToken =
    cookieStore.get('travel_auth_session')?.value ??
    cookieStore.get('auth_token')?.value ??
    cookieStore.get('token')?.value

  // Also accept token forwarded as Authorization header from client
  const headerToken = request.headers.get('Authorization')?.replace('Bearer ', '')

  const token = headerToken ?? cookieToken ?? ''

  console.log(`[history/${sessionId}] token found: ${!!token}, source: ${headerToken ? 'header' : cookieToken ? 'cookie' : 'none'}`)

  const res = await fetch(`${API}/api/chat/history/${sessionId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  })

  console.log(`[history/${sessionId}] Laravel response: ${res.status}`)

  if (!res.ok) {
    // Return empty array so UI doesn't crash — check server logs for 401/403
    return NextResponse.json([], { status: 200 })
  }

  const data = await res.json()
  return NextResponse.json(data)
}
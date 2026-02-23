// app/api/chat/reply/route.ts
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const API = process.env.NEXT_PUBLIC_API_URL

export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get('travel_auth_session')?.value
  const body = await request.json()

  const res = await fetch(`${API}/api/chat/reply`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token ?? ''}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  })

  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
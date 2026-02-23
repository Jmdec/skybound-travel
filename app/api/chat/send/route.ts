// app/api/chat/send/route.ts
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const API = process.env.NEXT_PUBLIC_API_URL

export async function POST(req: Request) {
  const cookieStore = await cookies()
  const token = cookieStore.get('travel_auth_session')?.value

  const body = await req.json()

  const res = await fetch(`${API}/api/chat/send`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token ?? ''}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
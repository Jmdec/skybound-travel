// app/api/user/route.ts
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const API = process.env.NEXT_PUBLIC_API_URL

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get('travel_auth_session')?.value

  const res = await fetch(`${API}/api/user`, {
    headers: {
      Authorization: `Bearer ${token ?? ''}`,
      Accept: 'application/json',
    },
  })

  if (!res.ok) {
    return NextResponse.json({ name: 'Guest' }, { status: 200 })
  }

  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
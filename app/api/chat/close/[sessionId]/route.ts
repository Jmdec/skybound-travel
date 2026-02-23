// app/api/chat/close/[sessionId]/route.ts
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const API = process.env.NEXT_PUBLIC_API_URL

export async function PATCH(_: Request, { params }: { params: { sessionId: string } }) {
  const cookieStore = await cookies()
  const token = cookieStore.get('travel_auth_session')?.value

  const res = await fetch(`${API}/api/chat/close/${params.sessionId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token ?? ''}`,
      Accept: 'application/json',
    },
  })

  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
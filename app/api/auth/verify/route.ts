import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get(process.env.COOKIE_NAME || 'travel_auth_session')
    const authTokenCookie = cookieStore.get('auth_token')

    // ✅ debug
    console.log('COOKIE_NAME env:', process.env.COOKIE_NAME)
    console.log('sessionCookie:', sessionCookie)
    console.log('authTokenCookie:', authTokenCookie)

    const token = sessionCookie?.value || authTokenCookie?.value

    console.log('token to use:', token)

    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    console.log('calling Laravel:', `${apiUrl}/api/auth/me`)

    const response = await fetch(`${apiUrl}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })

    console.log('Laravel response status:', response.status)
    const data = await response.json()
    console.log('Laravel response data:', data)

    if (!response.ok) {
      if (response.status === 401) {
        cookieStore.delete(process.env.COOKIE_NAME || 'travel_auth_session')
      }
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    return NextResponse.json({ user: data.user }, { status: 200 })
  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
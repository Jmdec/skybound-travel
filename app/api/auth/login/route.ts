import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      )
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    const response = await fetch(`${apiUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    const cookieStore = await cookies()

    // ✅ main session cookie
    cookieStore.set(
      process.env.COOKIE_NAME || 'travel_auth_session',
      data.token,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax', // ✅ changed from strict to lax
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      }
    )

    // ✅ non-httpOnly cookie so AuthContext can also read it client-side if needed
    cookieStore.set(
      'auth_token',
      data.token,
      {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      }
    )

    return NextResponse.json(
      {
        message: 'Login successful',
        user: data.user,
        token: data.token, // ✅ return token in response body
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
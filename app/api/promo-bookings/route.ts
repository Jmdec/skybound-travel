import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get(process.env.COOKIE_NAME || 'travel_auth_session')
    const token = sessionCookie?.value

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    // ✅ Just get the raw formData and pipe it straight to Laravel — no file processing here
    const formData = await request.formData()

    const laravelForm = new FormData()
    laravelForm.append('promotion_id',   formData.get('promotion_id') as string)
    laravelForm.append('full_name',      formData.get('full_name') as string)
    laravelForm.append('email',          formData.get('email') as string)
    laravelForm.append('phone',          formData.get('phone') as string)
    laravelForm.append('payment_method', formData.get('payment_method') as string)
    laravelForm.append('total_amount',   formData.get('total_amount') as string)

    // ✅ Forward the raw File object as-is — Laravel handles saving
    const receipt = formData.get('receipt') as File | null
    if (receipt && receipt.size > 0) {
      laravelForm.append('receipt', receipt, receipt.name)
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    const response = await fetch(`${apiUrl}/api/promo-bookings`, {
      method: 'POST',
      headers: {
        // ✅ NO Content-Type header — fetch auto-sets multipart/form-data with correct boundary
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: laravelForm,
    })

    const text = await response.text()
    let data
    try {
      data = JSON.parse(text)
    } catch {
      console.error('Laravel non-JSON response:', text.substring(0, 500))
      return NextResponse.json({ message: 'Laravel error' }, { status: 500 })
    }

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error('Promo booking error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get(process.env.COOKIE_NAME || 'travel_auth_session')
    const token = sessionCookie?.value

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    const response = await fetch(`${apiUrl}/api/promo-bookings`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await response.json()
    if (!response.ok) return NextResponse.json(data, { status: response.status })
    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    console.error('Promo bookings fetch error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
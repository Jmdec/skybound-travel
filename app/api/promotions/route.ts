import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    const response = await fetch(`${apiUrl}/api/promotions`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    })

    const text = await response.text()
    let data
    try {
      data = JSON.parse(text)
    } catch {
      console.error('Laravel GET non-JSON response:', text.substring(0, 500))
      return NextResponse.json({ message: 'Laravel error' }, { status: 500 })
    }

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    console.error('Promotions fetch error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
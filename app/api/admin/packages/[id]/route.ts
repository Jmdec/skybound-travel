import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get(process.env.COOKIE_NAME || 'travel_auth_session')
    const token = sessionCookie?.value

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const image = formData.get('image') as File | null

    let imagePath = formData.get('image_path') as string || ''

    if (image && image.size > 0) {
      try {
        const bytes = await image.arrayBuffer()
        const buffer = Buffer.from(bytes)
        const filename = `${uuidv4()}.${image.name.split('.').pop()}`
        const uploadDir = join(process.cwd(), 'public', 'uploads', 'packages')

        await mkdir(uploadDir, { recursive: true })
        await writeFile(join(uploadDir, filename), buffer)
        imagePath = `/uploads/packages/${filename}`
      } catch (err) {
        console.error('Image upload error:', err)
        return NextResponse.json({ message: 'Failed to upload image' }, { status: 400 })
      }
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    const response = await fetch(`${apiUrl}/api/admin/packages/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: formData.get('name'),
        description: formData.get('description'),
        destination: formData.get('destination'),
        price: formData.get('price'),
        duration_days: formData.get('duration_days'),
        featured: formData.get('featured') === 'true',
        image_path: imagePath,
      }),
    })

    if (!response.ok) {
      return NextResponse.json(
        { message: 'Failed to update package' },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    console.error('Package update error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get(process.env.COOKIE_NAME || 'travel_auth_session')
    const token = sessionCookie?.value

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    const response = await fetch(`${apiUrl}/api/admin/packages/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      return NextResponse.json(
        { message: 'Failed to delete package' },
        { status: response.status }
      )
    }

    return NextResponse.json({ message: 'Package deleted' }, { status: 200 })
  } catch (error) {
    console.error('Package delete error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

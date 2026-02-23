import { cookies } from 'next/headers';

export const cookieName = process.env.COOKIE_NAME || 'travel_auth_session';

export async function getSessionCookie() {
  try {
    const cookieStore = await cookies();
    return cookieStore.get(cookieName)?.value;
  } catch (error) {
    console.error('Error reading session cookie:', error);
    return null;
  }
}

export async function setSessionCookie(value: string, maxAge: number = 604800) {
  try {
    const cookieStore = await cookies();
    cookieStore.set(cookieName, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: maxAge,
      path: '/',
    });
  } catch (error) {
    console.error('Error setting session cookie:', error);
  }
}

export async function deleteSessionCookie() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(cookieName);
  } catch (error) {
    console.error('Error deleting session cookie:', error);
  }
}

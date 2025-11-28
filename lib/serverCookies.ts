'use server';
import { cookies } from 'next/headers';

export async function getServerCookie(key: string) {
  try {
    const cookieStore = await cookies();
    const value = cookieStore.get(key)?.value;
    if (value === undefined || value === null) {
      return null;
    }
    return typeof value === 'string' ? JSON.parse(value) : value;
  } catch (error) {
    console.error('Error getting server cookie:', error);
    return null;
  }
}
export async function setServerCookie(key: string, value: unknown) {
  try {
    const cookieStore = await cookies();
    cookieStore.set(key, JSON.stringify(value), {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: '/',
      sameSite: 'lax',
    });
  } catch (error) {
    console.error('Error setting server cookie:', error);
  }
}

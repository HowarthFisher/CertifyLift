'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { revokeCert } from '@/lib/audit-log'

export async function loginAdmin(formData) {
  const password = formData.get('password')
  if (password && password === process.env.ADMIN_PASSWORD) {
    const cookieStore = await cookies()
    cookieStore.set('admin_auth', process.env.ADMIN_PASSWORD, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 8, // 8 hours
      path: '/',
    })
    redirect('/admin')
  } else {
    redirect('/admin?error=1')
  }
}

export async function logoutAdmin() {
  const cookieStore = await cookies()
  cookieStore.set('admin_auth', '', { maxAge: 0, path: '/' })
  redirect('/admin')
}

export async function revokeAdminCert(formData) {
  const certId = formData.get('certId')
  if (certId) revokeCert(certId)
  revalidatePath('/admin')
}

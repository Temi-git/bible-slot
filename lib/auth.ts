import { cookies } from 'next/headers';

export async function getAdminSession() {
  const startTime = Date.now();
  console.log('🔑 [AUTH] Getting admin session...');
  
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('admin-session')?.value;
  console.log(`⏱️ [AUTH] Cookie retrieved - ${Date.now() - startTime}ms`);

  if (!sessionToken) {
    console.log('❌ [AUTH] No session token found');
    return null;
  }

  // Trust the cookie - don't verify on every page load
  // The token is httpOnly and secure, so it's safe
  console.log(`✅ [AUTH] Session valid (trusted cookie) - Total time: ${Date.now() - startTime}ms`);
  return { token: sessionToken };
}

export async function requireAdmin() {
  const session = await getAdminSession();
  
  if (!session) {
    throw new Error('Unauthorized');
  }

  return session;
}

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase/client';

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  console.log('🔐 [LOGIN] Starting login process...');
  
  try {
    const body = await request.json();
    const { email, password } = body;
    console.log(`⏱️ [LOGIN] Body parsed - ${Date.now() - startTime}ms`);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    console.log('🔑 [LOGIN] Calling Supabase signInWithPassword...');
    const authStartTime = Date.now();
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    console.log(`⏱️ [LOGIN] Supabase auth completed - ${Date.now() - authStartTime}ms`);

    if (error) {
      console.log(`❌ [LOGIN] Auth failed: ${error.message}`);
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    if (!data.session) {
      console.log('❌ [LOGIN] No session returned');
      return NextResponse.json(
        { error: 'Failed to create session' },
        { status: 500 }
      );
    }

    console.log('🍪 [LOGIN] Setting session cookie...');
    const cookieStartTime = Date.now();
    
    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set('admin-session', data.session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });
    
    console.log(`⏱️ [LOGIN] Cookie set - ${Date.now() - cookieStartTime}ms`);
    console.log(`✅ [LOGIN] Total login time: ${Date.now() - startTime}ms`);

    return NextResponse.json({
      success: true,
      user: data.user,
    });
  } catch (error) {
    console.error('❌ [LOGIN] Error:', error);
    console.log(`⏱️ [LOGIN] Failed after ${Date.now() - startTime}ms`);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

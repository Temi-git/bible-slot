// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const { session_id } = body;

    if (!session_id) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Verify total time is within limit
    const { data: slots } = await supabaseAdmin
      .from('slots')
      .select('minutes')
      .eq('session_id', session_id);

    if (slots) {
      const totalMinutes = slots.reduce((sum, slot) => sum + slot.minutes, 0);
      
      if (totalMinutes > 120) {
        return NextResponse.json(
          { error: 'Cannot publish: total time exceeds 120 minutes' },
          { status: 400 }
        );
      }
    }

    // Update session status
    const { data, error } = await supabaseAdmin
      .from('sessions')
      .update({ status: 'published' })
      .eq('id', session_id)
      .select()
      .single();

    if (error) {
      console.error('Publish error:', error);
      return NextResponse.json(
        { error: 'Failed to publish session' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, session: data });
  } catch (error) {
    console.error('Publish error:', error);
    return NextResponse.json(
      { error: 'Unauthorized or publish failed' },
      { status: 401 }
    );
  }
}

// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    if (!date) {
      return NextResponse.json(
        { error: 'Date parameter is required' },
        { status: 400 }
      );
    }

    // Validate date is a weekday
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.getDay();
    if (dayOfWeek < 1 || dayOfWeek > 5) {
      return NextResponse.json(
        { error: 'Date must be a weekday (Monday-Friday)' },
        { status: 400 }
      );
    }

    // Check if session exists for this date
    let { data: session } = await supabaseAdmin
      .from('sessions')
      .select('*')
      .eq('date', date)
      .single();

    // Create if doesn't exist
    if (!session) {
      const { data: newSession } = await supabaseAdmin
        .from('sessions')
        .insert({ date, status: 'draft' })
        .select()
        .single();
      
      session = newSession;
    }

    if (!session) {
      return NextResponse.json(
        { error: 'Failed to load session' },
        { status: 500 }
      );
    }

    // Fetch slots for this session with member info
    const { data: slots } = await supabaseAdmin
      .from('slots')
      .select(`
        id,
        member_id,
        topic,
        minutes,
        position,
        members (
          name
        )
      `)
      .eq('session_id', session.id)
      .order('position');

    const sessionData = {
      id: session.id,
      date: session.date,
      status: session.status,
      slots: slots?.map(slot => ({
        id: slot.id,
        member_id: slot.member_id,
        member_name: (slot.members as any)?.name || 'Unknown',
        topic: slot.topic,
        minutes: slot.minutes,
        position: slot.position,
      })) || [],
    };

    return NextResponse.json({ session: sessionData });
  } catch (error) {
    console.error('Session fetch error:', error);
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
}

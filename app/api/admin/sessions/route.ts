// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';

function getWeekDates(weekOffset: number = 0) {
  const today = new Date();
  
  // Get Monday of the target week
  const currentDay = today.getDay();
  const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1; // Sunday is 0
  const monday = new Date(today);
  monday.setDate(today.getDate() - daysFromMonday + (weekOffset * 7));
  monday.setHours(0, 0, 0, 0);

  // Calculate all 5 days (Mon-Fri)
  const dates: string[] = [];
  for (let i = 0; i < 5; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);
  }

  // Get week end (Friday)
  const friday = new Date(monday);
  friday.setDate(monday.getDate() + 4);

  return { 
    dates,
    weekStart: monday,
    weekEnd: friday
  };
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const weekOffset = parseInt(searchParams.get('weekOffset') || '0');

    const { dates, weekStart, weekEnd } = getWeekDates(weekOffset);

    const sessions: Record<string, any> = {
      Monday: null,
      Tuesday: null,
      Wednesday: null,
      Thursday: null,
      Friday: null,
    };

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

    for (let i = 0; i < 5; i++) {
      const date = dates[i];
      const day = days[i];

      // Check if session exists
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

      if (session) {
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

        sessions[day] = {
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
      }
    }

    return NextResponse.json({ 
      weekData: {
        weekStart: weekStart.toISOString(),
        weekEnd: weekEnd.toISOString(),
        sessions
      }
    });
  } catch (error) {
    console.error('Sessions fetch error:', error);
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
}

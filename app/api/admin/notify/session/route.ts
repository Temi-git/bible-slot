// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';
import { formatDayName } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    // Get the most recently published session
    const { data: session } = await supabaseAdmin
      .from('sessions')
      .select('*')
      .eq('status', 'published')
      .order('date', { ascending: false })
      .limit(1)
      .single();

    if (!session) {
      return NextResponse.json({ session: null });
    }

    // Fetch slots with member info
    const { data: slots } = await supabaseAdmin
      .from('slots')
      .select(`
        id,
        member_id,
        topic,
        minutes,
        position,
        notified_at,
        access_token,
        members (
          name,
          phone
        )
      `)
      .eq('session_id', session.id)
      .order('position');

    // Check which members have push subscriptions
    const memberIds = slots?.map(s => s.member_id) || [];
    const { data: subscriptions } = await supabaseAdmin
      .from('push_subscriptions')
      .select('member_id')
      .in('member_id', memberIds);

    const memberIdsWithSubs = new Set(subscriptions?.map(s => s.member_id) || []);

    const sessionData = {
      id: session.id,
      date: session.date,
      day: formatDayName(session.date),
      slots: slots?.map(slot => ({
        id: slot.id,
        member_id: slot.member_id,
        member_name: (slot.members as any)?.name || 'Unknown',
        member_phone: (slot.members as any)?.phone || '',
        topic: slot.topic,
        minutes: slot.minutes,
        position: slot.position,
        notified_at: slot.notified_at,
        access_token: slot.access_token,
        has_subscription: memberIdsWithSubs.has(slot.member_id),
      })) || [],
    };

    return NextResponse.json({ session: sessionData });
  } catch (error) {
    console.error('Notify session fetch error:', error);
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
}

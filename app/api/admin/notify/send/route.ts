// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';
import * as webpush from 'web-push';
import { calculateStartTime, formatNotificationMessage, formatDayName } from '@/lib/utils';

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

    // Configure web-push with VAPID keys
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT!,
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
      process.env.VAPID_PRIVATE_KEY!
    );

    // Get session and slots
    const { data: session, error: sessionError } = await supabaseAdmin
      .from('sessions')
      .select('*')
      .eq('id', session_id)
      .single();

    if (sessionError || !session || session.status !== 'published') {
      return NextResponse.json(
        { error: 'Session not found or not published' },
        { status: 400 }
      );
    }

    const { data: slots, error: slotsError } = await supabaseAdmin
      .from('slots')
      .select(`
        id,
        member_id,
        topic,
        minutes,
        position,
        access_token,
        notified_at,
        members (
          name
        )
      `)
      .eq('session_id', session_id)
      .order('position');

    if (slotsError || !slots || slots.length === 0) {
      return NextResponse.json(
        { error: 'No slots found' },
        { status: 400 }
      );
    }

    const day = formatDayName(session.date);
    const results = [];

    for (const slot of slots) {
      // Skip if already notified
      if (slot.notified_at) {
        results.push({ slot_id: slot.id, status: 'already_sent' });
        continue;
      }

      // Get member's push subscriptions
      const { data: subscriptions } = await supabaseAdmin
        .from('push_subscriptions')
        .select('*')
        .eq('member_id', slot.member_id);

      if (!subscriptions || subscriptions.length === 0) {
        results.push({ slot_id: slot.id, status: 'no_subscription' });
        continue;
      }

      // Calculate start time
      const previousMinutes = slots
        .slice(0, slot.position)
        .map(s => s.minutes);
      const startTime = calculateStartTime(slot.position, previousMinutes);

      // Create notification
      const memberName = (slot.members as any)?.name || 'Unknown';
      const firstName = memberName.split(' ')[0];
      const message = formatNotificationMessage(
        firstName,
        day,
        startTime,
        slot.minutes,
        slot.topic
      );

      const slotUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/slot/${slot.access_token}`;

      const notification = {
        title: 'Your Bible Slot',
        body: message,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        data: {
          url: slotUrl,
        },
      };

      // Send to all subscriptions
      let sent = false;
      for (const sub of subscriptions) {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: sub.keys,
            },
            JSON.stringify(notification)
          );
          sent = true;
        } catch (error: any) {
          console.error('Push notification error:', error);
          
          // Remove expired subscriptions
          if (error.statusCode === 410 || error.statusCode === 404) {
            await supabaseAdmin
              .from('push_subscriptions')
              .delete()
              .eq('id', sub.id);
          }
        }
      }

      if (sent) {
        // Mark as notified
        await supabaseAdmin
          .from('slots')
          .update({ notified_at: new Date().toISOString() })
          .eq('id', slot.id);

        results.push({ slot_id: slot.id, status: 'sent' });
      } else {
        results.push({ slot_id: slot.id, status: 'failed' });
      }
    }

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error('Notification send error:', error);
    return NextResponse.json(
      { error: 'Unauthorized or send failed' },
      { status: 401 }
    );
  }
}

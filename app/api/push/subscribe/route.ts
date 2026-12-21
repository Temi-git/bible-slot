// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { formatPhoneNumber } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscription, phone } = body;

    if (!subscription || !phone) {
      return NextResponse.json(
        { error: 'Subscription and phone are required' },
        { status: 400 }
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Find member by phone
    const { data: member } = await supabaseAdmin
      .from('members')
      .select('id')
      .eq('phone', formattedPhone)
      .single();

    if (!member) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      );
    }

    // Check if subscription already exists
    const { data: existing } = await supabaseAdmin
      .from('push_subscriptions')
      .select('id')
      .eq('endpoint', subscription.endpoint)
      .single();

    if (existing) {
      return NextResponse.json({ success: true, exists: true });
    }

    // Save subscription
    const { error } = await supabaseAdmin
      .from('push_subscriptions')
      .insert({
        member_id: member.id,
        endpoint: subscription.endpoint,
        keys: subscription.keys,
        expires_at: subscription.expirationTime 
          ? new Date(subscription.expirationTime).toISOString() 
          : null,
      });

    if (error) {
      console.error('Subscription save error:', error);
      return NextResponse.json(
        { error: 'Failed to save subscription' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Push subscription error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

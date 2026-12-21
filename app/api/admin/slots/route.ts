// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function PUT(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const { session_id, slots } = body;

    if (!session_id || !Array.isArray(slots)) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    // Update each slot's position
    for (const slot of slots) {
      await supabaseAdmin
        .from('slots')
        .update({ position: slot.position })
        .eq('id', slot.id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Slot update error:', error);
    return NextResponse.json(
      { error: 'Unauthorized or update failed' },
      { status: 401 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const { session_id, member_id, topic, minutes } = body;

    if (!session_id || !member_id || !topic || !minutes) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (minutes <= 0) {
      return NextResponse.json(
        { error: 'Minutes must be greater than 0' },
        { status: 400 }
      );
    }

    // Get current slot count for position
    const { data: existingSlots } = await supabaseAdmin
      .from('slots')
      .select('position')
      .eq('session_id', session_id)
      .order('position', { ascending: false })
      .limit(1);

    const nextPosition = existingSlots && existingSlots.length > 0 
      ? existingSlots[0].position + 1 
      : 0;

    // Create new slot
    const { data: newSlot, error } = await supabaseAdmin
      .from('slots')
      .insert({
        session_id,
        member_id,
        topic,
        minutes,
        position: nextPosition,
      })
      .select()
      .single();

    if (error) {
      console.error('Slot creation error:', error);
      
      // Check if it's a time limit violation
      if (error.message.includes('120 minutes')) {
        return NextResponse.json(
          { error: 'Adding this slot would exceed the 120-minute limit' },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to create slot' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, slot: newSlot });
  } catch (error) {
    console.error('Slot creation error:', error);
    return NextResponse.json(
      { error: 'Unauthorized or creation failed' },
      { status: 401 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const { slot_id, minutes } = body;

    if (!slot_id || !minutes) {
      return NextResponse.json(
        { error: 'Slot ID and minutes are required' },
        { status: 400 }
      );
    }

    if (minutes <= 0) {
      return NextResponse.json(
        { error: 'Minutes must be greater than 0' },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from('slots')
      .update({ minutes })
      .eq('id', slot_id)
      .select()
      .single();

    if (error) {
      if (error.message.includes('120 minutes')) {
        return NextResponse.json(
          { error: 'Updating this slot would exceed the 120-minute limit' },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to update slot' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, slot: data });
  } catch (error) {
    console.error('Slot update error:', error);
    return NextResponse.json(
      { error: 'Unauthorized or update failed' },
      { status: 401 }
    );
  }
}

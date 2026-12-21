// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';

// GET all pending requests (optionally filtered by date)
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    let query = supabaseAdmin
      .from('requests')
      .select(`
        id,
        topic,
        preferred_day,
        preferred_date,
        status,
        created_at,
        members (
          id,
          name,
          phone
        )
      `)
      .eq('status', 'pending');

    // Filter by date if provided
    if (date) {
      query = query.eq('preferred_date', date);
    }

    const { data: requests, error } = await query.order('created_at', { ascending: true });

    if (error) {
      console.error('Requests fetch error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch requests' },
        { status: 500 }
      );
    }

    const formattedRequests = requests?.map(req => ({
      id: req.id,
      topic: req.topic,
      preferred_day: req.preferred_day,
      preferred_date: req.preferred_date,
      status: req.status,
      created_at: req.created_at,
      member_id: req.members?.id,
      member_name: req.members?.name,
      member_phone: req.members?.phone,
    })) || [];

    return NextResponse.json({ requests: formattedRequests });
  } catch (error) {
    console.error('Requests API error:', error);
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
}

// POST - Approve a request and create a slot
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const { request_id, session_id, minutes } = body;

    if (!request_id || !session_id || !minutes) {
      return NextResponse.json(
        { error: 'Request ID, session ID, and minutes are required' },
        { status: 400 }
      );
    }

    if (minutes <= 0) {
      return NextResponse.json(
        { error: 'Minutes must be greater than 0' },
        { status: 400 }
      );
    }

    // Get the request
    const { data: req, error: reqError } = await supabaseAdmin
      .from('requests')
      .select('*')
      .eq('id', request_id)
      .single();

    if (reqError || !req) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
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

    // Create the slot
    const { data: newSlot, error: slotError } = await supabaseAdmin
      .from('slots')
      .insert({
        session_id,
        member_id: req.member_id,
        topic: req.topic,
        minutes,
        position: nextPosition,
      })
      .select()
      .single();

    if (slotError) {
      console.error('Slot creation error:', slotError);
      
      if (slotError.message.includes('120 minutes')) {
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

    // Update request status to approved
    const { error: updateError } = await supabaseAdmin
      .from('requests')
      .update({ status: 'approved' })
      .eq('id', request_id);

    if (updateError) {
      console.error('Request update error:', updateError);
    }

    return NextResponse.json({ 
      success: true, 
      slot: newSlot 
    });
  } catch (error) {
    console.error('Approve request error:', error);
    return NextResponse.json(
      { error: 'Unauthorized or approval failed' },
      { status: 401 }
    );
  }
}

// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { formatPhoneNumber } from '@/lib/utils';
import { logEnvCheck } from '@/lib/check-env';

export async function POST(request: NextRequest) {
  try {
    // Log environment check on first request
    logEnvCheck();
    
    const body = await request.json();
    const { name, phone, topic, preferredDate, consent } = body;

    // Validate required fields
    if (!name || !phone || !topic || !preferredDate || !consent) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate date is a weekday
    const date = new Date(preferredDate);
    const dayOfWeek = date.getDay();
    if (dayOfWeek < 1 || dayOfWeek > 5) {
      return NextResponse.json(
        { error: 'Please select a weekday (Monday-Friday)' },
        { status: 400 }
      );
    }

    // Format phone number
    const formattedPhone = formatPhoneNumber(phone);

    // Validate phone format
    if (!/^\+234[0-9]{10}$/.test(formattedPhone)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Must be a Nigerian number.' },
        { status: 400 }
      );
    }

    // Check if member exists, if not create
    let member;
    const { data: existingMember } = await supabaseAdmin
      .from('members')
      .select('*')
      .eq('phone', formattedPhone)
      .single();

    if (existingMember) {
      member = existingMember;
    } else {
      const { data: newMember, error: memberError } = await supabaseAdmin
        .from('members')
        .insert({
          name,
          phone: formattedPhone,
        })
        .select()
        .single();

      if (memberError) {
        console.error('=== MEMBER CREATION ERROR ===');
        console.error('Error code:', memberError.code);
        console.error('Error message:', memberError.message);
        console.error('Error details:', memberError.details);
        console.error('Error hint:', memberError.hint);
        console.error('Phone format:', formattedPhone);
        console.error('Name:', name);
        console.error('============================');
        
        return NextResponse.json(
          { error: `Failed to create member: ${memberError.message}` },
          { status: 500 }
        );
      }

      member = newMember;
    }

    // Create request
    const { data: newRequest, error: requestError } = await supabaseAdmin
      .from('requests')
      .insert({
        member_id: member.id,
        topic,
        preferred_date: preferredDate,
        preferred_day: date.toLocaleDateString('en-US', { weekday: 'long' }), // Keep for backward compatibility
        status: 'pending',
      })
      .select()
      .single();

    if (requestError) {
      console.error('=== REQUEST CREATION ERROR ===');
      console.error('Error code:', requestError.code);
      console.error('Error message:', requestError.message);
      console.error('Error details:', requestError.details);
      console.error('Error hint:', requestError.hint);
      console.error('Member ID:', member.id);
      console.error('Topic:', topic);
      console.error('Preferred date:', preferredDate);
      console.error('==============================');
      
      return NextResponse.json(
        { error: `Failed to create request: ${requestError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      request: newRequest,
    });
  } catch (error) {
    console.error('Request submission error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

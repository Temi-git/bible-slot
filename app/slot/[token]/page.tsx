// @ts-nocheck
import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/server';
import { calculateStartTime, formatDayName } from '@/lib/utils';

export default async function SlotPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  // Fetch slot by access token
  const { data: slot } = await supabaseAdmin
    .from('slots')
    .select(`
      id,
      topic,
      minutes,
      position,
      sessions (
        date,
        status
      ),
      members (
        name
      )
    `)
    .eq('access_token', token)
    .single();

  if (!slot) {
    notFound();
  }

  const session = slot.sessions as any;
  const member = slot.members as any;

  if (session.status !== 'published') {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-sm p-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Not Yet Published</h1>
          <p className="text-gray-600">
            Your slot has not been published yet. You'll receive a notification when it's ready.
          </p>
        </div>
      </main>
    );
  }

  // Get all slots for this session to calculate start time
  const { data: allSlots } = await supabaseAdmin
    .from('slots')
    .select('minutes, position')
    .eq('session_id', (session as any).id)
    .order('position');

  const previousMinutes = (allSlots || [])
    .filter(s => s.position < slot.position)
    .map(s => s.minutes);

  const startTime = calculateStartTime(slot.position, previousMinutes);
  const day = formatDayName(session.date);
  const date = new Date(session.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm p-6 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Bible Slot</h1>
          <p className="text-gray-600">{day}, {date}</p>
        </div>

        <div className="border-t border-b py-6 space-y-4">
          <div>
            <div className="text-sm text-gray-600">Name</div>
            <div className="text-lg font-semibold text-gray-900">{member.name}</div>
          </div>

          <div>
            <div className="text-sm text-gray-600">Time</div>
            <div className="text-lg font-semibold text-gray-900">{startTime}</div>
          </div>

          <div>
            <div className="text-sm text-gray-600">Duration</div>
            <div className="text-lg font-semibold text-gray-900">{slot.minutes} minutes</div>
          </div>

          <div>
            <div className="text-sm text-gray-600">Topic</div>
            <div className="text-lg font-semibold text-gray-900">{slot.topic}</div>
          </div>
        </div>

        <div className="text-center text-sm text-gray-600">
          Study session: 8:00 to 10:00 AM (Africa/Lagos)
        </div>
      </div>
    </main>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { calculateStartTime, generateWhatsAppLink, formatNotificationMessage, formatDayName } from '@/lib/utils';

type SlotWithMember = {
  id: string;
  member_id: string;
  member_name: string;
  member_phone: string;
  topic: string;
  minutes: number;
  position: number;
  notified_at: string | null;
  access_token: string;
  has_subscription: boolean;
};

type SessionInfo = {
  id: string;
  date: string;
  day: string;
  slots: SlotWithMember[];
};

export default function NotifyView() {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifying, setNotifying] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadPublishedSession();
  }, []);

  const loadPublishedSession = async () => {
    try {
      const response = await fetch('/api/admin/notify/session');
      const data = await response.json();
      
      if (response.ok && data.session) {
        setSession(data.session);
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    } finally {
      setLoading(false);
    }
  };

  const notifyAll = async () => {
    if (!session) return;

    setNotifying(true);
    try {
      const response = await fetch('/api/admin/notify/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: session.id }),
      });

      if (response.ok) {
        await loadPublishedSession();
      }
    } catch (error) {
      console.error('Failed to send notifications:', error);
    } finally {
      setNotifying(false);
    }
  };

  const getNotificationStatus = (slot: SlotWithMember): string => {
    if (slot.notified_at) return 'Sent';
    if (!slot.has_subscription) return 'Alerts off';
    return 'Ready';
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'Sent': return 'text-green-600';
      case 'Ready': return 'text-blue-600';
      case 'Alerts off': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const readyCount = session?.slots.filter(
    s => s.has_subscription && !s.notified_at
  ).length || 0;

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (!session) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 text-center">
        <p className="text-gray-600">No published session found</p>
        <button
          onClick={() => router.push('/admin/arrange')}
          className="mt-4 px-6 py-2 bg-navy text-white rounded-lg hover:bg-navy-dark"
        >
          Back to Arrange
        </button>
      </div>
    );
  }

  const exampleSlot = session.slots[0];
  let previewMessage = '';
  if (exampleSlot) {
    const previousMinutes = session.slots
      .slice(0, exampleSlot.position)
      .map(s => s.minutes);
    const startTime = calculateStartTime(exampleSlot.position, previousMinutes);
    
    previewMessage = formatNotificationMessage(
      exampleSlot.member_name.split(' ')[0],
      session.day,
      startTime,
      exampleSlot.minutes,
      exampleSlot.topic
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header with back button */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/admin/arrange')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Back to arrange"
        >
          <svg 
            className="w-6 h-6 text-gray-700" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M15 19l-7-7 7-7" 
            />
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Send the slots</h1>
          <p className="text-sm sm:text-base text-gray-600">
            {session.day} published, 8:00 to 10:00 am
          </p>
        </div>
      </div>

      {/* Notify all button */}
      <button
        onClick={notifyAll}
        disabled={notifying || readyCount === 0}
        className="w-full bg-green text-white py-3 sm:py-4 px-4 sm:px-6 rounded-lg text-sm sm:text-base font-medium hover:bg-green-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {notifying ? 'Sending...' : `Notify all (${readyCount} can receive)`}
      </button>

      {/* Slots list */}
      <div className="space-y-3 sm:space-y-4">
        {session.slots.map((slot, index) => {
          const previousMinutes = session.slots
            .slice(0, index)
            .map(s => s.minutes);
          const startTime = calculateStartTime(index, previousMinutes);
          const status = getNotificationStatus(slot);

          return (
            <div
              key={slot.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg gap-2 sm:gap-0"
            >
              <div className="flex-1">
                <div className="font-semibold text-gray-900 text-sm sm:text-base">{slot.member_name}</div>
                <div className="text-xs sm:text-sm text-gray-600">
                  {startTime}, {slot.minutes} min
                </div>
              </div>

              <div className="text-left sm:text-right">
                <div className={`text-xs sm:text-sm font-medium ${getStatusColor(status)}`}>
                  {status}
                </div>
                {status === 'Alerts off' && (
                  <a
                    href={generateWhatsAppLink(
                      slot.member_phone,
                      formatNotificationMessage(
                        slot.member_name.split(' ')[0],
                        session.day,
                        startTime,
                        slot.minutes,
                        slot.topic
                      )
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline inline-block mt-1"
                  >
                    Send via WhatsApp
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Notification preview */}
      {previewMessage && (
        <div className="border-t pt-4 sm:pt-6">
          <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">Notification preview</h3>
          <p className="text-gray-700 text-sm sm:text-base">{previewMessage}</p>
        </div>
      )}
    </div>
  );
}

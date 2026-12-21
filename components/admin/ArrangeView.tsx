'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { calculateStartTime } from '@/lib/utils';
import PendingRequests from './PendingRequestsByDate';

type SlotData = {
  id: string;
  member_id: string;
  member_name: string;
  topic: string;
  minutes: number;
  position: number;
};

type SessionData = {
  id: string;
  date: string;
  status: 'draft' | 'published';
  slots: SlotData[];
};

export default function ArrangeView() {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    console.log('🎨 [CLIENT] ArrangeView mounted');
    // Generate available dates (14 weekdays from today)
    const dates = generateWeekdays(14);
    console.log('📅 [CLIENT] Generated dates:', dates);
    setAvailableDates(dates);
    
    // Set today or next weekday as default
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const dayOfWeek = today.getDay();
    
    console.log('📆 [CLIENT] Today:', todayStr, 'Day of week:', dayOfWeek);
    
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      console.log('✅ [CLIENT] Setting today as selected date');
      setSelectedDate(todayStr);
    } else {
      // If weekend, select next Monday
      console.log('📅 [CLIENT] Weekend - selecting next Monday:', dates[0]);
      setSelectedDate(dates[0]);
    }
  }, []);

  useEffect(() => {
    if (selectedDate) {
      console.log('🔄 [CLIENT] Selected date changed:', selectedDate);
      loadSessionForDate();
      
      // Auto-refresh every 30 seconds
      const interval = setInterval(() => {
        if (autoRefresh) {
          console.log('🔄 [CLIENT] Auto-refreshing...');
          loadSessionForDate(true); // Silent refresh
        }
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [selectedDate, autoRefresh]);

  const generateWeekdays = (count: number): string[] => {
    const dates: string[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let currentDate = new Date(today);
    let found = 0;
    
    while (found < count) {
      const dayOfWeek = currentDate.getDay();
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        dates.push(currentDate.toISOString().split('T')[0]);
        found++;
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dates;
  };

  const loadSessionForDate = async (silent = false) => {
    if (!silent) {
      console.log('⏳ [CLIENT] Loading session for date:', selectedDate);
      setLoading(true);
    }
    
    try {
      console.log('🌐 [CLIENT] Fetching /api/admin/sessions/by-date?date=' + selectedDate);
      const response = await fetch(`/api/admin/sessions/by-date?date=${selectedDate}`);
      const data = await response.json();
      
      console.log('📦 [CLIENT] Response:', response.status, data);
      
      if (response.ok) {
        setSessionData(data.session);
        console.log('✅ [CLIENT] Session loaded successfully');
      } else {
        console.error('❌ [CLIENT] Failed to load session:', data);
      }
    } catch (error) {
      console.error('❌ [CLIENT] Error loading session:', error);
    } finally {
      if (!silent) {
        setLoading(false);
        console.log('✅ [CLIENT] Loading complete');
      }
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin');
    router.refresh();
  };

  const goToPreviousDate = () => {
    const currentIndex = availableDates.indexOf(selectedDate);
    if (currentIndex > 0) {
      setSelectedDate(availableDates[currentIndex - 1]);
    }
  };

  const goToNextDate = () => {
    const currentIndex = availableDates.indexOf(selectedDate);
    if (currentIndex < availableDates.length - 1) {
      setSelectedDate(availableDates[currentIndex + 1]);
    }
  };

  const goToToday = () => {
    const today = new Date().toISOString().split('T')[0];
    if (availableDates.includes(today)) {
      setSelectedDate(today);
    } else {
      setSelectedDate(availableDates[0]);
    }
  };

  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);
    
    const isToday = dateOnly.getTime() === today.getTime();
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const formatted = date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
    
    return `${formatted} (${dayName})${isToday ? ' - Today' : ''}`;
  };

  const formatFullDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const moveSlotUp = async (index: number) => {
    if (index === 0) return;
    
    const newSlots = [...slots];
    [newSlots[index - 1], newSlots[index]] = [newSlots[index], newSlots[index - 1]];
    
    // Update positions
    newSlots.forEach((slot, i) => {
      slot.position = i;
    });

    await updateSlots(newSlots);
  };

  const moveSlotDown = async (index: number) => {
    if (index === slots.length - 1) return;
    
    const newSlots = [...slots];
    [newSlots[index], newSlots[index + 1]] = [newSlots[index + 1], newSlots[index]];
    
    // Update positions
    newSlots.forEach((slot, i) => {
      slot.position = i;
    });

    await updateSlots(newSlots);
  };

  const updateSlots = async (newSlots: SlotData[]) => {
    if (!sessionData) return;

    try {
      const response = await fetch('/api/admin/slots', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionData.id,
          slots: newSlots,
        }),
      });

      if (response.ok) {
        await loadSessionForDate();
      }
    } catch (error) {
      console.error('Failed to update slots:', error);
    }
  };

  const publishSession = async () => {
    if (!sessionData || isOverLimit) return;

    // Confirmation dialog with full date
    const fullDate = formatFullDate(sessionData.date);
    const confirmMessage = `Publish schedule for ${fullDate}?\n\n` +
      `Total: ${totalMinutes} minutes\n` +
      `Slots: ${slots.length}\n\n` +
      `After publishing, members will be notified.`;

    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      const response = await fetch('/api/admin/sessions/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionData.id,
        }),
      });

      if (response.ok) {
        await loadSessionForDate();
        alert(`${formatDateDisplay(sessionData.date)} has been published!`);
      }
    } catch (error) {
      console.error('Failed to publish session:', error);
      alert('Failed to publish session. Please try again.');
    }
  };

  const slots = sessionData?.slots || [];
  const totalMinutes = slots.reduce((sum, slot) => sum + slot.minutes, 0);
  const isOverLimit = totalMinutes > 120;
  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Arrange the order</h1>
          <p className="text-sm sm:text-base text-gray-600">Admin view, signed in</p>
        </div>
        <button
          onClick={handleLogout}
          className="px-3 sm:px-4 py-2 text-xs sm:text-sm text-gray-600 hover:text-gray-900"
        >
          Logout
        </button>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center gap-2">
        <button
          onClick={goToPreviousDate}
          disabled={availableDates.indexOf(selectedDate) === 0}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-30"
          aria-label="Previous date"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <select
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="flex-1 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-transparent text-sm sm:text-base"
        >
          {availableDates.map((date) => (
            <option key={date} value={date}>
              {formatDateDisplay(date)}
            </option>
          ))}
        </select>

        <button
          onClick={goToNextDate}
          disabled={availableDates.indexOf(selectedDate) === availableDates.length - 1}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-30"
          aria-label="Next date"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {!isToday && (
          <button
            onClick={goToToday}
            className="px-3 py-2 text-xs sm:text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 whitespace-nowrap"
          >
            Today
          </button>
        )}
      </div>

      {/* Auto-refresh indicator */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>Auto-refresh: {autoRefresh ? 'On' : 'Off'} (every 30s)</span>
        <button
          onClick={() => setAutoRefresh(!autoRefresh)}
          className="text-blue-600 hover:underline"
        >
          {autoRefresh ? 'Disable' : 'Enable'}
        </button>
      </div>

      {/* Selected date header */}
      {sessionData && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                {formatFullDate(sessionData.date)}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                {sessionData.status === 'published' ? '✓ Published' : 'Draft'} • Session ID: {sessionData.id.slice(0, 8)}...
              </p>
            </div>
            {sessionData.status === 'draft' && slots.length > 0 && (
              <span className="text-xs sm:text-sm px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full">
                Not Published
              </span>
            )}
            {sessionData.status === 'published' && (
              <span className="text-xs sm:text-sm px-2 py-1 bg-green-100 text-green-800 rounded-full">
                Published
              </span>
            )}
          </div>
        </div>
      )}

      {/* Time summary */}
      <div className={`text-xs sm:text-sm ${isOverLimit ? 'text-red-600' : 'text-gray-900'}`}>
        <strong>{totalMinutes} of 120 minutes</strong>, 8:00 to 10:00 am
        {isOverLimit && <span className="ml-2">(Exceeds limit by {totalMinutes - 120} minutes)</span>}
      </div>

      {/* Slots list */}
      <div className="space-y-2 sm:space-y-3">
        {slots.length === 0 ? (
          <p className="text-gray-500 text-center py-6 sm:py-8 text-sm sm:text-base">
            No slots for {formatDateDisplay(selectedDate)} yet
          </p>
        ) : (
          slots.map((slot, index) => {
            const previousMinutes = slots.slice(0, index).map(s => s.minutes);
            const startTime = calculateStartTime(index, previousMinutes);

            return (
              <div
                key={slot.id}
                className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg gap-2"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                    {startTime} {slot.member_name}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600 truncate">
                    {slot.minutes} min, {slot.topic}
                  </div>
                </div>

                <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                  <button
                    onClick={() => moveSlotUp(index)}
                    disabled={index === 0}
                    className="p-2 border-2 border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => moveSlotDown(index)}
                    disabled={index === slots.length - 1}
                    className="p-2 border-2 border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ↓
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Publish button */}
      {sessionData && slots.length > 0 && (
        <div className="space-y-2">
          <button
            onClick={publishSession}
            disabled={isOverLimit || sessionData.status === 'published'}
            className="w-full bg-navy text-white py-3 sm:py-4 px-4 sm:px-6 rounded-lg text-sm sm:text-base font-medium hover:bg-navy-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sessionData.status === 'published' ? '✓ Published' : `Publish ${formatDateDisplay(selectedDate)}`}
          </button>
          
          {sessionData.status === 'published' && (
            <button
              onClick={() => router.push('/admin/notify')}
              className="w-full bg-green text-white py-3 sm:py-4 px-4 sm:px-6 rounded-lg text-sm sm:text-base font-medium hover:bg-green-dark transition-colors"
            >
              Send Notifications →
            </button>
          )}
        </div>
      )}

      {/* Pending requests */}
      <PendingRequests 
        onRequestAdded={loadSessionForDate}
        selectedDate={selectedDate}
        sessionId={sessionData?.id || null}
      />
    </div>
  );
}

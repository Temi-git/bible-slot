'use client';

import { useState, useEffect } from 'react';

type PendingRequest = {
  id: string;
  member_id: string;
  member_name: string;
  member_phone: string;
  topic: string;
  preferred_date: string;
  created_at: string;
};

type PendingRequestsByDateProps = {
  onRequestAdded: () => void;
  selectedDate: string;
  sessionId: string | null;
};

export default function PendingRequestsByDate({ 
  onRequestAdded, 
  selectedDate, 
  sessionId 
}: PendingRequestsByDateProps) {
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [minutes, setMinutes] = useState<Record<string, number>>({});

  useEffect(() => {
    if (selectedDate) {
      loadRequestsForDate();
    }
  }, [selectedDate]);

  const loadRequestsForDate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/requests?date=${selectedDate}`);
      const data = await response.json();
      
      if (response.ok) {
        setRequests(data.requests);
        // Initialize default minutes (25 for each)
        const defaultMinutes: Record<string, number> = {};
        data.requests.forEach((req: PendingRequest) => {
          defaultMinutes[req.id] = 25;
        });
        setMinutes(defaultMinutes);
      }
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToSession = async (requestId: string) => {
    if (!sessionId) {
      alert('No session available for this date');
      return;
    }

    const mins = minutes[requestId] || 25;

    if (mins <= 0) {
      alert('Minutes must be greater than 0');
      return;
    }

    setAddingId(requestId);

    try {
      const response = await fetch('/api/admin/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request_id: requestId,
          session_id: sessionId,
          minutes: mins,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add slot');
      }

      // Remove from local list
      setRequests(requests.filter(r => r.id !== requestId));
      
      // Notify parent to refresh
      onRequestAdded();
      
      alert('Slot added successfully!');
    } catch (error) {
      console.error('Add slot error:', error);
      alert(error instanceof Error ? error.message : 'Failed to add slot');
    } finally {
      setAddingId(null);
    }
  };

  const updateMinutes = (requestId: string, value: string) => {
    const num = parseInt(value) || 0;
    setMinutes({ ...minutes, [requestId]: num });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mt-4 sm:mt-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
          Pending Requests for {formatDate(selectedDate)}
        </h2>
        <p className="text-gray-600 text-sm">Loading...</p>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mt-4 sm:mt-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
          Pending Requests for {formatDate(selectedDate)}
        </h2>
        <p className="text-gray-600 text-sm">No pending requests for this date</p>
        <p className="text-gray-500 text-xs mt-2">
          Members who picked {formatDate(selectedDate)} will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mt-4 sm:mt-6">
      <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
        Pending Requests for {formatDate(selectedDate)} ({requests.length})
      </h2>
      
      <div className="space-y-2 sm:space-y-3">
        {requests.map((request) => (
          <div
            key={request.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg gap-3"
          >
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                {request.member_name}
              </div>
              <div className="text-xs sm:text-sm text-gray-600 truncate">
                {request.topic}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {request.member_phone} • Requested: {formatDate(request.preferred_date)}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor={`minutes-${request.id}`} className="text-xs sm:text-sm text-gray-700 whitespace-nowrap">
                  Minutes:
                </label>
                <input
                  type="number"
                  id={`minutes-${request.id}`}
                  min="1"
                  max="120"
                  value={minutes[request.id] || 25}
                  onChange={(e) => updateMinutes(request.id, e.target.value)}
                  className="w-16 sm:w-20 px-2 py-1 border border-gray-300 rounded text-xs sm:text-sm"
                />
              </div>

              <button
                onClick={() => handleAddToSession(request.id)}
                disabled={addingId === request.id || !sessionId}
                className="px-3 sm:px-4 py-2 bg-green text-white rounded-lg text-xs sm:text-sm font-medium hover:bg-green-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {addingId === request.id ? 'Adding...' : 'Add to Schedule'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs sm:text-sm text-blue-800">
        💡 <strong>Tip:</strong> These members specifically requested {formatDate(selectedDate)}. 
        Add them to the schedule and arrange the order above.
      </div>
    </div>
  );
}

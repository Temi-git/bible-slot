'use client';

import { useState, useEffect } from 'react';

type PendingRequest = {
  id: string;
  member_id: string;
  member_name: string;
  member_phone: string;
  topic: string;
  preferred_day: string;
  created_at: string;
};

type PendingRequestsProps = {
  onRequestAdded: () => void;
  currentDay: string;
  currentSessionId: string | null;
  currentDate?: string;
};

export default function PendingRequests({ onRequestAdded, currentDay, currentSessionId, currentDate }: PendingRequestsProps) {
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [minutes, setMinutes] = useState<Record<string, number>>({});

  const formatDate = (date?: string) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const response = await fetch('/api/admin/requests');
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
    if (!currentSessionId) {
      alert('No session available for this day');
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
          session_id: currentSessionId,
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

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Pending Requests</h2>
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Pending Requests</h2>
        <p className="text-gray-600">No pending requests</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mt-4 sm:mt-6">
      <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
        Pending Requests ({requests.length})
      </h2>
      
      <div className="space-y-2 sm:space-y-3">
        {requests.map((request) => (
          <div
            key={request.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg gap-3"
          >
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-900 text-sm sm:text-base truncate">{request.member_name}</div>
              <div className="text-xs sm:text-sm text-gray-600 truncate">
                {request.topic} • Prefers {request.preferred_day}
              </div>
              <div className="text-xs text-gray-500 mt-1">{request.member_phone}</div>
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
                disabled={addingId === request.id || !currentSessionId}
                className="px-3 sm:px-4 py-2 bg-green text-white rounded-lg text-xs sm:text-sm font-medium hover:bg-green-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {addingId === request.id ? 'Adding...' : (
                  <>
                    Add to {currentDay}
                    {currentDate && <span className="block text-xs opacity-80">{formatDate(currentDate)}</span>}
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

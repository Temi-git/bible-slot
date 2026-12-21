'use client';

import { useState, useEffect } from 'react';
import { formatPhoneNumber } from '@/lib/utils';
import { 
  registerServiceWorker, 
  requestNotificationPermission, 
  subscribeToPush, 
  savePushSubscription,
  isIOS,
  isStandalone 
} from '@/lib/pwa';

export default function RequestForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('');
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedPhone, setSubmittedPhone] = useState('');
  const [error, setError] = useState('');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showIOSInstall, setShowIOSInstall] = useState(false);
  const [availableDates, setAvailableDates] = useState<string[]>([]);

  useEffect(() => {
    // Check if iOS and not standalone
    if (isIOS() && !isStandalone()) {
      setShowIOSInstall(true);
    }

    // Listen for beforeinstallprompt event (Android/Desktop)
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Generate available dates (next 14 weekdays)
    generateAvailableDates();
    
    console.log('📅 RequestForm mounted, generating dates...');

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const generateAvailableDates = () => {
    const dates: string[] = [];
    const today = new Date();
    
    // Use a more reliable method for mobile
    let year = today.getFullYear();
    let month = today.getMonth();
    let day = today.getDate();
    
    let count = 0;
    let attempts = 0;
    const maxAttempts = 30; // Safety limit
    
    // Get next 14 weekdays (Monday-Friday)
    while (count < 14 && attempts < maxAttempts) {
      const currentDate = new Date(year, month, day);
      const dayOfWeek = currentDate.getDay();
      
      // Only weekdays (1=Monday, 5=Friday)
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        // Format as YYYY-MM-DD
        const formatted = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
        dates.push(formatted);
        count++;
      }
      
      // Move to next day
      day++;
      attempts++;
    }
    
    console.log('📅 Generated dates:', dates);
    console.log('✅ Total dates:', dates.length);
    setAvailableDates(dates);
    
    // Set first available date as default
    if (dates.length > 0) {
      console.log('✅ Setting default date:', dates[0]);
      setPreferredDate(dates[0]);
    } else {
      console.error('❌ No dates generated!');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formattedPhone = formatPhoneNumber(phone);
      
      const response = await fetch('/api/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: formattedPhone,
          topic,
          preferredDate,
          consent,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit request');
      }

      setSubmittedPhone(formattedPhone);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleAllowNotifications = async () => {
    try {
      const permission = await requestNotificationPermission();
      
      if (permission !== 'granted') {
        alert('Notifications are blocked. Please enable them in your browser settings.');
        return;
      }

      // Register service worker
      const registration = await registerServiceWorker();
      
      if (!registration) {
        alert('Failed to register for notifications.');
        return;
      }

      // Wait for service worker to be ready
      await navigator.serviceWorker.ready;

      // Wait a bit more for service worker to fully activate
      await new Promise(resolve => setTimeout(resolve, 500));

      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;
      
      if (!vapidPublicKey) {
        alert('Push notifications not configured. Please contact admin.');
        return;
      }

      const subscription = await subscribeToPush(registration, vapidPublicKey);

      if (!subscription) {
        alert('Failed to subscribe to notifications. Please try again.');
        return;
      }

      const saved = await savePushSubscription(subscription, submittedPhone);

      if (saved) {
        alert('Notifications enabled! You\'ll receive your slot time here.');
      } else {
        alert('Failed to save notification settings.');
      }
    } catch (error) {
      console.error('Notification setup error:', error);
      alert('Failed to set up notifications. You can try again later.');
    }
  };

  const handleInstallApp = () => {
    if (showIOSInstall) {
      // Show iOS install instructions
      alert('To install:\n1. Tap the Share button (square with arrow)\n2. Scroll down and tap "Add to Home Screen"');
    } else if (deferredPrompt) {
      // Android/Desktop install
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
        }
        setDeferredPrompt(null);
      });
    }
  };

  if (submitted) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h2>
          <p className="text-sm sm:text-base text-gray-600">
            Your request has been received. The admin will review and arrange the schedule.
          </p>
        </div>

        <div className="border-2 border-gray-200 rounded-lg p-4 sm:p-6 space-y-4">
          <h3 className="text-base sm:text-base font-semibold text-gray-900">Get your slot time on this phone</h3>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              type="button"
              onClick={handleAllowNotifications}
              className="flex-1 bg-green text-white py-4 sm:py-3 px-4 rounded-lg text-base font-medium hover:bg-green-dark transition-colors"
            >
              Allow notifications
            </button>
            {(deferredPrompt || showIOSInstall) && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="flex-1 bg-white border-2 border-gray-300 text-gray-900 py-4 sm:py-3 px-4 rounded-lg text-base font-medium hover:bg-gray-50 transition-colors"
              >
                Install app
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-4 sm:p-6 space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Take a Bible slot</h1>
        <p className="text-sm sm:text-base text-gray-600">
          Monday to Friday, 8:00 to 10:00 am. No account needed.
        </p>
      </div>

      <div className="space-y-4 sm:space-y-5">
        <div>
          <label htmlFor="name" className="block text-base sm:text-sm font-medium text-gray-900 mb-2">
            Your name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-4 text-base border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-navy"
            placeholder="Grace Ade"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-base sm:text-sm font-medium text-gray-900 mb-2">
            WhatsApp number
          </label>
          <input
            type="tel"
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="w-full px-4 py-4 text-base border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-navy"
            placeholder="+234 801 234 5678"
          />
        </div>

        <div>
          <label htmlFor="topic" className="block text-base sm:text-sm font-medium text-gray-900 mb-2">
            What would you like to share?
          </label>
          <input
            type="text"
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            className="w-full px-4 py-4 text-base border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-navy"
            placeholder="Faith, Hebrews 11"
          />
        </div>

        <div>
          <label htmlFor="preferredDate" className="block text-base sm:text-sm font-medium text-gray-900 mb-2">
            Pick your preferred date ({availableDates.length} available)
          </label>
          <select
            id="preferredDate"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            required
            className="w-full px-4 py-4 text-base border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-navy bg-white"
          >
            <option value="">Tap to select a date...</option>
            {availableDates.map((date) => (
              <option key={date} value={date}>
                {formatDateDisplay(date)}
              </option>
            ))}
          </select>
          <p className="text-xs sm:text-xs text-gray-500 mt-2">
            Bible study sessions: Monday to Friday, 8:00-10:00 AM
          </p>
        </div>

        <div className="flex items-start gap-3 py-2">
          <input
            type="checkbox"
            id="consent"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            className="mt-1 h-5 w-5 sm:h-4 sm:w-4 rounded border-gray-300 text-navy focus:ring-navy cursor-pointer"
          />
          <label htmlFor="consent" className="text-base sm:text-sm text-gray-700 cursor-pointer">
            The admin may contact me
          </label>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg text-red-700 text-sm sm:text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-navy text-white py-5 sm:py-4 px-6 rounded-lg text-lg sm:text-base font-medium hover:bg-navy-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Submitting...' : 'Request my slot'}
      </button>
    </form>
  );
}

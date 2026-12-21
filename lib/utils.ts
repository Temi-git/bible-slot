/**
 * Format phone number to E.164 format (+234...)
 */
export function formatPhoneNumber(phone: string): string {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // If starts with 234, add +
  if (cleaned.startsWith('234')) {
    return `+${cleaned}`;
  }
  
  // If starts with 0, replace with +234
  if (cleaned.startsWith('0')) {
    return `+234${cleaned.slice(1)}`;
  }
  
  // Otherwise, assume it's missing country code
  return `+234${cleaned}`;
}

/**
 * Calculate start time for a slot given its position
 * Session starts at 8:00 AM Africa/Lagos
 */
export function calculateStartTime(position: number, previousMinutes: number[]): string {
  const baseHour = 8;
  const baseMinute = 0;
  
  const totalMinutesBefore = previousMinutes.reduce((sum, m) => sum + m, 0);
  const startMinutes = baseMinute + totalMinutesBefore;
  
  const hour = baseHour + Math.floor(startMinutes / 60);
  const minute = startMinutes % 60;
  
  return `${hour}:${minute.toString().padStart(2, '0')}`;
}

/**
 * Format date to day name
 */
export function formatDayName(date: string): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const d = new Date(date);
  return days[d.getDay()];
}

/**
 * Validate that a date is Monday-Friday
 */
export function isWeekday(date: string | Date): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = d.getDay();
  return day >= 1 && day <= 5;
}

/**
 * Generate WhatsApp message link
 */
export function generateWhatsAppLink(phone: string, message: string): string {
  const cleanPhone = phone.replace(/\D/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

/**
 * Format notification message
 */
export function formatNotificationMessage(
  name: string,
  day: string,
  time: string,
  minutes: number,
  topic: string
): string {
  return `Hello ${name}, your Bible slot is ${day} at ${time} for ${minutes} minutes. Topic: ${topic}.`;
}

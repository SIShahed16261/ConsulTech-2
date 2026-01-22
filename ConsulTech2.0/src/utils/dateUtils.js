/**
 * Date utility functions for scheduling system
 * Provides centralized date/time validation and manipulation
 */

/**
 * Check if a date is in the past (ignoring time)
 */
export const isPastDate = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [year, month, day] = typeof date === 'string' ? date.split('-').map(Number) : [date.getFullYear(), date.getMonth() + 1, date.getDate()];
    const checkDate = new Date(year, month - 1, day, 0, 0, 0, 0);

    return checkDate < today;
};

/**
 * Check if a datetime is in the past
 */
export const isPastDateTime = (dateStr, timeStr) => {
    const dateTime = parseDateTime(dateStr, timeStr);
    return dateTime < new Date();
};

/**
 * Check if two datetime ranges overlap
 */
export const dateTimeRangesOverlap = (start1, end1, start2, end2) => {
    const s1 = new Date(start1);
    const e1 = new Date(end1);
    const s2 = new Date(start2);
    const e2 = new Date(end2);

    return (
        (s1 >= s2 && s1 < e2) ||
        (e1 > s2 && e1 <= e2) ||
        (s1 <= s2 && e1 >= e2)
    );
};

/**
 * Format date for display (e.g., "Monday, Jan 27, 2026")
 */
export const formatDateForDisplay = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

/**
 * Format date for input field (YYYY-MM-DD)
 */
export const formatDateForInput = (date) => {
    return new Date(date).toISOString().split('T')[0];
};

/**
 * Get today's date in YYYY-MM-DD format
 */
export const getTodayString = () => {
    return formatDateForInput(new Date());
};

/**
 * Combine date and time into ISO datetime string
 */
export const combineDateAndTime = (date, time) => {
    return `${date}T${time}:00`;
};

/**
 * Parse datetime string to Date object
 */
export const parseDateTime = (dateStr, timeStr) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const [hours, minutes] = timeStr.split(':').map(Number);

    // month is 0-indexed in Date constructor
    const dateTime = new Date(year, month - 1, day, hours, minutes, 0, 0);
    return dateTime;
};

/**
 * Get array of dates for the next N days
 */
export const getNextNDays = (startDate, n) => {
    const dates = [];
    const current = new Date(startDate);

    for (let i = 0; i < n; i++) {
        dates.push(formatDateForInput(current));
        current.setDate(current.getDate() + 1);
    }

    return dates;
};

/**
 * Get the day name from a date
 */
export const getDayName = (date) => {
    return new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
};

/**
 * Check if a slot has expired (date + end time is in the past)
 */
export const isSlotExpired = (slotDate, endTime) => {
    return isPastDateTime(slotDate, endTime);
};

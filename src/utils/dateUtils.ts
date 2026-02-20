export type DateParts = {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
};

/**
 * Returns the number of days in a given month of a given year.
 */
export const getDaysInMonth = (year: number, month: number): number => {
    return new Date(year, month + 1, 0).getDate();
};

/**
 * Returns the day of the week (0-6, Sunday-Saturday) of the 1st of the month.
 */
export const getStartDayOfMonth = (year: number, month: number): number => {
    return new Date(year, month, 1).getDay();
};

/**
 * Checks if two dates represents the same day in UTC.
 */
export const isSameDay = (date1: Date, date2: Date): boolean => {
    return (
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate()
    );
};

export const addDays = (date: Date, days: number): Date => {
    const newDate = new Date(date);
    newDate.setDate(date.getDate() + days);
    return newDate;
};

export const addMonths = (date: Date, months: number): Date => {
    const newDate = new Date(date);
    newDate.setMonth(date.getMonth() + months);
    return newDate;
};

export const addYears = (date: Date, years: number): Date => {
    const newDate = new Date(date);
    newDate.setFullYear(date.getFullYear() + years);
    return newDate;
};

/**
 * Normalizes a date string to ensure cross-browser compatibility.
 */
export const parseDate = (dateString: string): Date | null => {
    const parsed = new Date(dateString);
    return isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Returns a list of available standard IANA timezones (Supported by Intl).
 */
export const getAvailableTimezones = (): string[] => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (typeof Intl !== 'undefined' && typeof (Intl as any).supportedValuesOf === 'function') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (Intl as any).supportedValuesOf('timeZone');
    }
    // Fallback for older environments
    return ['UTC', 'America/New_York', 'Europe/London', 'Asia/Tokyo'];
};

/**
 * Converts a native Date to the specific DateParts in the target timezone without shifting instant.
 * Essential for rendering the Calendar correctly in the targeted timezone.
 */
export const toTargetTimezoneParts = (date: Date, timezone: string): DateParts => {
    const options: Intl.DateTimeFormatOptions = {
        timeZone: timezone,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hourCycle: 'h23',
    };

    const formatter = new Intl.DateTimeFormat('en-US', options);
    const parts = formatter.formatToParts(date);

    const getPart = (type: Intl.DateTimeFormatPartTypes) => {
        const p = parts.find((p) => p.type === type);
        return p ? parseInt(p.value, 10) : 0;
    };

    return {
        year: getPart('year'),
        // Intl month is 1-12, Date uses 0-11
        month: getPart('month') - 1,
        day: getPart('day'),
        hour: getPart('hour'),
        minute: getPart('minute'),
        second: getPart('second'),
    };
};

/**
 * Converts DateParts representing a local time in a specific timezone to a UTC Date.
 * Properly handles edge cases around DST boundaries.
 */
export const fromTargetTimezoneParts = (parts: DateParts, timezone: string): Date => {
    const { year, month, day, hour, minute, second } = parts;

    // Create a naive UTC date from the parts.
    const naiveDate = new Date(Date.UTC(year, month, day, hour, minute, second));
    const startUtcTime = naiveDate.getTime();

    // We format a guess in the target timezone to find out what its parts are.
    // The difference between the parts we WANT and the parts we GOT tells us
    // roughly how much we need to shift.

    // A robust way mapping local to UTC is to guess the offset, apply it, check parts, and adjust.
    // Timezone offsets are usually within -12 to +14 hours.

    // 1. Guess offset = 0.
    const guessDate = new Date(startUtcTime);
    const checkParts = toTargetTimezoneParts(guessDate, timezone);

    // Calculate the difference between what we want (naive) and what we got from formatting UTC as local.
    // e.g. We want 10AM local. We formatted 10AM UTC, got 6AM local. Difference = 4 hours. 
    // We need to shift our underlying UTC instant backwards by 4 hours to make the local format say 10AM.
    const diffMs = Date.UTC(checkParts.year, checkParts.month, checkParts.day, checkParts.hour, checkParts.minute, checkParts.second) - startUtcTime;

    // Apply first adjustment
    let iterDate = new Date(startUtcTime - diffMs);
    const iterParts = toTargetTimezoneParts(iterDate, timezone);

    // 2. If it's not perfect (e.g. we crossed a DST boundary during the shift), adjust again.
    if (
        iterParts.year !== year ||
        iterParts.month !== month ||
        iterParts.day !== day ||
        iterParts.hour !== hour ||
        iterParts.minute !== minute
    ) {
        const diffMs2 = Date.UTC(iterParts.year, iterParts.month, iterParts.day, iterParts.hour, iterParts.minute, iterParts.second) - Date.UTC(year, month, day, hour, minute, second);
        iterDate = new Date(iterDate.getTime() - diffMs2);
    }

    return iterDate;
};

/**
 * Helper to clamp a date between an optional min and max bounds.
 */
export const clampDate = (date: Date, minDate?: Date | null, maxDate?: Date | null): Date => {
    let clamped = date;
    if (minDate && clamped < minDate) clamped = minDate;
    if (maxDate && clamped > maxDate) clamped = maxDate;
    return clamped;
};

export const isWithinBounds = (date: Date, minDate?: Date | null, maxDate?: Date | null): boolean => {
    if (minDate && date < minDate) return false;
    if (maxDate && date > maxDate) return false;
    return true;
};

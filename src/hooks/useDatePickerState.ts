import { useState, useCallback } from 'react';
import { toTargetTimezoneParts, fromTargetTimezoneParts, isWithinBounds } from '../utils/dateUtils';

export interface DateRange {
    start: Date | null;
    end: Date | null;
}

export interface UseDatePickerStateProps {
    initialRange?: DateRange;
    timezone?: string;
    minDate?: Date | null;
    maxDate?: Date | null;
    blackoutDates?: Date[];
    onChange?: (range: DateRange) => void;
}

export const useDatePickerState = ({
    initialRange = { start: null, end: null },
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    minDate = null,
    maxDate = null,
    blackoutDates = [],
    onChange,
}: UseDatePickerStateProps) => {
    const [range, setRange] = useState<DateRange>(initialRange);
    const [selectingPhase, setSelectingPhase] = useState<'start' | 'end'>(() => {
        if (initialRange.start && !initialRange.end) return 'end';
        return 'start';
    });
    const [hoverDate, setHoverDate] = useState<Date | null>(null);
    const [currentTimezone, setCurrentTimezone] = useState<string>(timezone);

    // The month currently being viewed in the calendar, represented by a Date in the start of the month 
    // in the selected timezone.
    const [viewedMonth, setViewedMonth] = useState<Date>(() => {
        if (initialRange.start) {
            // Just keep it simple, use the start date to show month
            return new Date(initialRange.start);
        }
        return new Date();
    });

    const isBlackoutDate = useCallback((date: Date) => {
        // Checking if `date` falls on any blackout date in the current timezone timezone
        const dateParts = toTargetTimezoneParts(date, currentTimezone);
        return blackoutDates.some((bd) => {
            const bdParts = toTargetTimezoneParts(bd, currentTimezone);
            return dateParts.year === bdParts.year && dateParts.month === bdParts.month && dateParts.day === bdParts.day;
        });
    }, [blackoutDates, currentTimezone]);

    const isValidDate = useCallback((date: Date) => {
        if (!isWithinBounds(date, minDate, maxDate)) return false;
        if (isBlackoutDate(date)) return false;
        return true;
    }, [minDate, maxDate, isBlackoutDate]);

    const handleDateSelect = useCallback((date: Date) => {
        if (!isValidDate(date)) return;

        let newRange = { ...range };

        // We want to combine the selected day (which we get from the grid at 00:00) 
        // with the hours/minutes/seconds of the conceptually existing start/end date 
        // OR default to 00:00 for start, 23:59 for end.

        if (selectingPhase === 'start') {
            // New start. Retain time if there's an existing start time in the range, or default to 00:00:00
            const timeParts = range.start ? toTargetTimezoneParts(range.start, currentTimezone) : { hour: 0, minute: 0, second: 0 };
            const selectedParts = toTargetTimezoneParts(date, currentTimezone);

            const newStartParts = {
                ...selectedParts,
                hour: timeParts.hour,
                minute: timeParts.minute,
                second: timeParts.second,
            };
            const newStart = fromTargetTimezoneParts(newStartParts, currentTimezone);

            newRange = { start: newStart, end: null };
            setSelectingPhase('end');
        } else {
            // selectingPhase === 'end'
            // Retain existing start date. Create end date.
            const timeParts = range.end ? toTargetTimezoneParts(range.end, currentTimezone) : { hour: 23, minute: 59, second: 59 };
            const selectedParts = toTargetTimezoneParts(date, currentTimezone);

            const newEndParts = {
                ...selectedParts,
                hour: timeParts.hour,
                minute: timeParts.minute,
                second: timeParts.second,
            };
            const newEnd = fromTargetTimezoneParts(newEndParts, currentTimezone);

            if (range.start && newEnd < range.start) {
                // User clicked a date before the start date. Restart selection.
                // Keep the existing start time for the new start date.
                const startPartsForNew = range.start ? toTargetTimezoneParts(range.start, currentTimezone) : { hour: 0, minute: 0, second: 0 };
                const newStartPartsRe = {
                    ...selectedParts,
                    hour: startPartsForNew.hour,
                    minute: startPartsForNew.minute,
                    second: startPartsForNew.second,
                };
                newRange = { start: fromTargetTimezoneParts(newStartPartsRe, currentTimezone), end: null };
                setSelectingPhase('end');
            } else {
                newRange = { ...range, end: newEnd };
                setSelectingPhase('start');
            }
        }

        setRange(newRange);
        if (onChange) {
            onChange(newRange);
        }
    }, [range, selectingPhase, isValidDate, onChange, currentTimezone]);

    const handleTimeChange = useCallback((type: 'start' | 'end', hours: number, minutes: number) => {
        const targetDate = range[type];
        if (!targetDate) return;

        // Keep the existing timezone date, but update hour and minute in that timezone
        const parts = toTargetTimezoneParts(targetDate, currentTimezone);
        parts.hour = hours;
        parts.minute = minutes;

        const updatedDate = fromTargetTimezoneParts(parts, currentTimezone);

        // Validate? (e.g., if updating start time pushes it past end time, etc.)
        const newRange = { ...range, [type]: updatedDate };

        // Basic sanity check: start cannot be after end
        if (newRange.start && newRange.end && newRange.start > newRange.end) {
            if (type === 'start') newRange.end = newRange.start;
            else newRange.start = newRange.end;
        }

        setRange(newRange);
        if (onChange) onChange(newRange);
    }, [range, currentTimezone, onChange]);

    const handleTimezoneChange = useCallback((newTimezone: string) => {
        setCurrentTimezone(newTimezone);
        // Note: we do NOT shift the underlying Date objects (which represent instants in time).
        // The UI will naturally re-render the Date instants translated to the new timezone.
    }, []);

    const navigateMonth = useCallback((direction: 1 | -1) => {
        // Add/subtract a month safely.
        const parts = toTargetTimezoneParts(viewedMonth, currentTimezone);
        parts.month += direction;
        if (parts.month > 11) {
            parts.month = 0;
            parts.year += 1;
        } else if (parts.month < 0) {
            parts.month = 11;
            parts.year -= 1;
        }
        // Snap to 1st of month to avoid overflow issues (like Jan 31 -> Feb 31 -> Mar 3)
        parts.day = 1;

        setViewedMonth(fromTargetTimezoneParts(parts, currentTimezone));
    }, [viewedMonth, currentTimezone]);

    return {
        range,
        setRange,
        selectingPhase,
        setSelectingPhase,
        hoverDate,
        setHoverDate,
        currentTimezone,
        handleTimezoneChange,
        viewedMonth,
        navigateMonth,
        handleDateSelect,
        handleTimeChange,
        isValidDate,
    };
};

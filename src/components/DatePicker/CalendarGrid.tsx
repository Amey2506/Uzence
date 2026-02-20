import React, { useMemo, useCallback, useRef } from 'react';
import { getDaysInMonth, getStartDayOfMonth, isSameDay, toTargetTimezoneParts, fromTargetTimezoneParts } from '../../utils/dateUtils';
import type { DateRange } from '../../hooks/useDatePickerState';

interface CalendarGridProps {
    viewedMonth: Date;
    range: DateRange;
    hoverDate: Date | null;
    timezone: string;
    onDateSelect: (date: Date) => void;
    onHover: (date: Date | null) => void;
    isValidDate: (date: Date) => boolean;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
    viewedMonth,
    range,
    hoverDate,
    timezone,
    onDateSelect,
    onHover,
    isValidDate,
}) => {
    const gridRef = useRef<HTMLTableElement>(null);

    // Generate the 6x7 grid
    const gridDays = useMemo(() => {
        const parts = toTargetTimezoneParts(viewedMonth, timezone);
        const year = parts.year;
        const month = parts.month;

        const daysInMonth = getDaysInMonth(year, month);
        const startDay = getStartDayOfMonth(year, month);

        const days: (Date | null)[] = [];

        // Padding before start of month
        for (let i = 0; i < startDay; i++) {
            days.push(null);
        }

        // Days of month
        for (let i = 1; i <= daysInMonth; i++) {
            // Create an instant for midnight on this date in the target timezone
            const dateParts = {
                year,
                month,
                day: i,
                hour: 0,
                minute: 0,
                second: 0
            };
            days.push(fromTargetTimezoneParts(dateParts, timezone));
        }

        // Padding after end of month to complete 6 weeks (42 cells)
        while (days.length < 42) {
            days.push(null);
        }

        return days;
    }, [viewedMonth, timezone]);

    const isInRange = useCallback(
        (date: Date) => {
            if (!range.start) return false;
            const tDate = date.getTime();
            const tStart = range.start.getTime();
            const tEnd = range.end ? range.end.getTime() : hoverDate?.getTime();

            if (!tEnd) return false;

            return Math.min(tStart, tEnd) <= tDate && tDate <= Math.max(tStart, tEnd);
        },
        [range, hoverDate]
    );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTableCellElement>, index: number) => {
        const targetDate = gridDays[index];
        if (!targetDate) return;

        const focusCell = (newIndex: number) => {
            if (newIndex >= 0 && newIndex < 42 && gridDays[newIndex]) {
                const cells = gridRef.current?.querySelectorAll<HTMLTableCellElement>('td[tabindex]');
                const newCell = Array.from(cells || []).find(c => Number(c.dataset.index) === newIndex);
                newCell?.focus();
            }
        };

        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                focusCell(index - 1);
                break;
            case 'ArrowRight':
                e.preventDefault();
                focusCell(index + 1);
                break;
            case 'ArrowUp':
                e.preventDefault();
                focusCell(index - 7);
                break;
            case 'ArrowDown':
                e.preventDefault();
                focusCell(index + 7);
                break;
            case 'Home':
                e.preventDefault();
                // Find first valid day in week
                focusCell(index - (index % 7));
                break;
            case 'End':
                e.preventDefault();
                // Find last valid day in week
                focusCell(Math.min(index + (6 - (index % 7)), 41)); // Simple approximation
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (isValidDate(targetDate)) {
                    onDateSelect(targetDate);
                }
                break;
        }
    };

    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    return (
        <table
            ref={gridRef}
            role="grid"
            aria-label="Calendar month"
            className="w-full border-collapse isolate"
            onMouseLeave={() => onHover(null)}
        >
            <thead>
                <tr>
                    {weekdays.map((day) => (
                        <th
                            key={day}
                            scope="col"
                            className="text-sm font-medium text-gray-500 pb-2 w-10 text-center"
                            aria-label={day}
                        >
                            {day}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {Array.from({ length: 6 }).map((_, rowIndex) => (
                    <tr key={rowIndex}>
                        {Array.from({ length: 7 }).map((_, colIndex) => {
                            const index = rowIndex * 7 + colIndex;
                            const date = gridDays[index];

                            if (!date) {
                                return <td key={colIndex} className="p-1" />;
                            }

                            const valid = isValidDate(date);
                            const isSelectedStart = range.start ? isSameDay(date, range.start) : false;
                            const isSelectedEnd = range.end ? isSameDay(date, range.end) : false;
                            const isSelected = isSelectedStart || isSelectedEnd;
                            const inRange = isInRange(date);

                            const isToday = isSameDay(date, new Date());

                            return (
                                <td
                                    key={colIndex}
                                    role="gridcell"
                                    data-index={index}
                                    tabIndex={valid ? (index === 0 ? 0 : -1) : undefined}
                                    aria-selected={isSelected}
                                    aria-disabled={!valid}
                                    aria-label={`${toTargetTimezoneParts(date, timezone).day}`}
                                    className="p-0.5 relative"
                                    onKeyDown={(e) => handleKeyDown(e, index)}
                                    onClick={() => valid && onDateSelect(date)}
                                    onMouseEnter={() => valid && onHover(date)}
                                >
                                    <div className={
                                        `w-10 h-10 flex items-center justify-center rounded-full text-sm outline-none transition-colors
                        ${!valid ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' : 'cursor-pointer'}
                        ${isSelected ? 'bg-primary-600 text-white font-semibold shadow-sm' : ''}
                        ${!isSelected && inRange && valid ? 'bg-primary-100 dark:bg-primary-900 text-primary-900 dark:text-primary-100' : ''}
                        ${!isSelected && !inRange && valid ? 'hover:bg-gray-100 dark:hover:bg-gray-800' : ''}
                        ${isToday && !isSelected ? 'border border-primary-500' : ''}
                        focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900
                        `
                                    }>
                                        {toTargetTimezoneParts(date, timezone).day}
                                    </div>
                                </td>
                            );
                        })}
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

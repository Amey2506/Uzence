import React from 'react';
import type { DateRange } from '../../hooks/useDatePickerState';

interface TimePickerProps {
    range: DateRange;
    timezone: string;
    onTimeChange: (type: 'start' | 'end', hours: number, minutes: number) => void;
    disabled?: boolean;
}

export const TimePicker: React.FC<TimePickerProps> = ({
    range,
    timezone,
    onTimeChange,
    disabled = false,
}) => {
    // Use Intl.DateTimeFormat parts to show the correct local time
    const getLocalTimeParts = (date: Date | null) => {
        if (!date) return { hour: 0, minute: 0 };
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            hour: 'numeric',
            minute: 'numeric',
            hourCycle: 'h23',
        });
        const parts = formatter.formatToParts(date);
        return {
            hour: parseInt(parts.find(p => p.type === 'hour')?.value || '0', 10),
            minute: parseInt(parts.find(p => p.type === 'minute')?.value || '0', 10),
        };
    };

    const startParts = getLocalTimeParts(range.start);
    const endParts = getLocalTimeParts(range.end);

    const hoursOptions = Array.from({ length: 24 }, (_, i) => i);
    const minutesOptions = Array.from({ length: 60 }, (_, i) => i);

    const renderSelects = (type: 'start' | 'end', parts: { hour: number; minute: number }) => (
        <div className="flex gap-2 items-center">
            <span className="text-sm font-medium w-12 text-gray-700 dark:text-gray-300">
                {type === 'start' ? 'Start:' : 'End:'}
            </span>
            <select
                aria-label={`${type} time hours`}
                className="form-select w-16 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={parts.hour}
                onChange={(e) => onTimeChange(type, parseInt(e.target.value, 10), parts.minute)}
                disabled={disabled || !range[type]}
            >
                {hoursOptions.map((h) => (
                    <option key={`h-${h}`} value={h}>
                        {h.toString().padStart(2, '0')}
                    </option>
                ))}
            </select>
            <span className="text-gray-500">:</span>
            <select
                aria-label={`${type} time minutes`}
                className="form-select w-16 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={parts.minute}
                onChange={(e) => onTimeChange(type, parts.hour, parseInt(e.target.value, 10))}
                disabled={disabled || !range[type]}
            >
                {minutesOptions.map((m) => (
                    <option key={`m-${m}`} value={m}>
                        {m.toString().padStart(2, '0')}
                    </option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="flex flex-col gap-3 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Time ({timezone})</div>
            {renderSelects('start', startParts)}
            {renderSelects('end', endParts)}
        </div>
    );
};

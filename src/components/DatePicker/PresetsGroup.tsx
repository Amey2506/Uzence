import React from 'react';
import { addDays, toTargetTimezoneParts, fromTargetTimezoneParts } from '../../utils/dateUtils';
import type { DateRange } from '../../hooks/useDatePickerState';

interface PresetsGroupProps {
    timezone: string;
    onSelect: (range: DateRange) => void;
    disabled?: boolean;
}

export const PresetsGroup: React.FC<PresetsGroupProps> = ({ timezone, onSelect, disabled }) => {
    const handleSelectPreset = (days: number) => {
        const now = new Date();

        // Calculate "Today" in the target timezone
        const todayParts = toTargetTimezoneParts(now, timezone);
        // Round to start of day
        todayParts.hour = 0;
        todayParts.minute = 0;
        todayParts.second = 0;
        const startOfToday = fromTargetTimezoneParts(todayParts, timezone);

        // End of day today
        const endTodayParts = { ...todayParts, hour: 23, minute: 59, second: 59 };
        let endOfRange = fromTargetTimezoneParts(endTodayParts, timezone);

        let startOfRange = startOfToday;

        if (days > 0) {
            // "Next X Days"
            startOfRange = startOfToday;
            // The end date is X days ahead, at 23:59:59
            const endDayParts = toTargetTimezoneParts(addDays(startOfToday, days - 1), timezone);
            endDayParts.hour = 23;
            endDayParts.minute = 59;
            endDayParts.second = 59;
            endOfRange = fromTargetTimezoneParts(endDayParts, timezone);
        } else if (days < 0) {
            // "Last X Days"
            // The start date is X days ago, at 00:00:00
            const startDayParts = toTargetTimezoneParts(addDays(startOfToday, days + 1), timezone);
            startDayParts.hour = 0;
            startDayParts.minute = 0;
            startDayParts.second = 0;
            startOfRange = fromTargetTimezoneParts(startDayParts, timezone);
            endOfRange = fromTargetTimezoneParts(endTodayParts, timezone);
        }

        onSelect({ start: startOfRange, end: endOfRange });
    };

    const presets = [
        { label: 'Today', days: 1 },
        { label: 'Yesterday', days: -1, single: true }, // Special case handled inline if needed, or just map. We'll simplify to Last/Next.
        { label: 'Last 7 Days', days: -7 },
        { label: 'Next 7 Days', days: 7 },
        { label: 'Last 30 Days', days: -30 },
    ];

    return (
        <div className="flex flex-col gap-2 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">Presets</div>
            <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                    <button
                        key={preset.label}
                        className="px-3 py-1.5 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => handleSelectPreset(preset.days)}
                        disabled={disabled}
                    >
                        {preset.label}
                    </button>
                ))}
                {/* Special Case: Yesterday */}
                <button
                    className="px-3 py-1.5 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => {
                        const now = new Date();
                        const yesterdayParts = toTargetTimezoneParts(addDays(now, -1), timezone);
                        yesterdayParts.hour = 0;
                        yesterdayParts.minute = 0;
                        yesterdayParts.second = 0;
                        const start = fromTargetTimezoneParts(yesterdayParts, timezone);

                        const yesterdayEndParts = { ...yesterdayParts, hour: 23, minute: 59, second: 59 };
                        const end = fromTargetTimezoneParts(yesterdayEndParts, timezone);
                        onSelect({ start, end });
                    }}
                    disabled={disabled}
                >
                    Yesterday
                </button>
            </div>
        </div>
    );
};

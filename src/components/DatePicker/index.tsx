import React from 'react';
import type { DateRange } from '../../hooks/useDatePickerState';
import { useDatePickerState } from '../../hooks/useDatePickerState';
import { CalendarGrid } from './CalendarGrid';
import { TimePicker } from './TimePicker';
import { TimezoneSelect } from './TimezoneSelect';
import { PresetsGroup } from './PresetsGroup';
import { toTargetTimezoneParts } from '../../utils/dateUtils';

export interface DatePickerProps {
    initialRange?: DateRange;
    timezone?: string;
    minDate?: Date;
    maxDate?: Date;
    blackoutDates?: Date[];
    onChange?: (range: DateRange) => void;
}

export const DatePicker: React.FC<DatePickerProps> = (props) => {
    const {
        range,
        setRange,
        selectingPhase,
        hoverDate,
        setHoverDate,
        currentTimezone,
        handleTimezoneChange,
        viewedMonth,
        navigateMonth,
        handleDateSelect,
        handleTimeChange,
        isValidDate,
    } = useDatePickerState({ ...props });

    const formatHeader = () => {
        const parts = toTargetTimezoneParts(viewedMonth, currentTimezone);
        const date = new Date(parts.year, parts.month, parts.day);
        return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);
    };

    const isComplete = range.start && range.end;

    return (
        <div className="w-full max-w-3xl bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 overflow-hidden text-gray-900 dark:text-gray-100 flex flex-col md:flex-row">

            {/* Sidebar for Controls & Presets */}
            <div className="w-full md:w-64 bg-gray-50 dark:bg-gray-900 p-4 border-r border-gray-200 dark:border-gray-800 flex flex-col gap-4">

                {/* Timezone Switcher */}
                <TimezoneSelect
                    value={currentTimezone}
                    onChange={handleTimezoneChange}
                />

                {/* Time Pickers */}
                <TimePicker
                    range={range}
                    timezone={currentTimezone}
                    onTimeChange={handleTimeChange}
                    disabled={!isComplete}
                />

                {/* Presets */}
                <PresetsGroup
                    timezone={currentTimezone}
                    onSelect={setRange}
                />
            </div>

            {/* Main Calendar Area */}
            <div className="flex-1 p-6">

                {/* Header (Month Navigation) */}
                <div className="flex items-center justify-between mb-6">
                    <button
                        aria-label="Previous month"
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
                        onClick={() => navigateMonth(-1)}
                    >
                        {/* SVG implementation */}
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>

                    <h2 className="text-lg font-semibold" aria-live="polite">
                        {formatHeader()}
                    </h2>

                    <button
                        aria-label="Next month"
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
                        onClick={() => navigateMonth(1)}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                    </button>
                </div>

                {/* Status Indicator */}
                <div className="mb-4 text-sm text-gray-500 dark:text-gray-400 h-5" aria-live="polite">
                    {selectingPhase === 'start' && !range.start ? 'Select start date' : ''}
                    {selectingPhase === 'end' && range.start ? 'Select end date' : ''}
                    {isComplete ? 'Range selected' : ''}
                </div>

                {/* Calendar Grid */}
                <CalendarGrid
                    viewedMonth={viewedMonth}
                    range={range}
                    hoverDate={hoverDate}
                    timezone={currentTimezone}
                    onDateSelect={handleDateSelect}
                    onHover={setHoverDate}
                    isValidDate={isValidDate}
                />
            </div>
        </div>
    );
};

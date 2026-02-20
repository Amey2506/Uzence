import React, { useMemo } from 'react';
import { getAvailableTimezones } from '../../utils/dateUtils';

interface TimezoneSelectProps {
    value: string;
    onChange: (tz: string) => void;
    disabled?: boolean;
}

export const TimezoneSelect: React.FC<TimezoneSelectProps> = ({
    value,
    onChange,
    disabled = false,
}) => {
    const timezones = useMemo(() => getAvailableTimezones(), []);

    return (
        <div className="flex flex-col gap-2 py-2">
            <label htmlFor="timezone-select" className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Timezone
            </label>
            <select
                id="timezone-select"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                className="form-select w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
                {timezones.map((tz) => (
                    <option key={tz} value={tz}>
                        {tz}
                    </option>
                ))}
            </select>
        </div>
    );
};

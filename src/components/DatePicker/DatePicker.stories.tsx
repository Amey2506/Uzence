/* eslint-disable storybook/no-renderer-packages */
import type { Meta, StoryObj } from '@storybook/react';
import { DatePicker } from './index';

const meta = {
    title: 'Components/DatePicker',
    component: DatePicker,
    parameters: {
        layout: 'centered',
    },
    tags: ['autodocs'],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

// 1. Basic usage
export const Default: Story = {
    args: {
        timezone: 'UTC',
    },
};

// 2. DST Boundary Crossing Scenario (e.g. US Eastern Time November transition)
// In 2024, US Eastern went from EDT (UTC-4) to EST (UTC-5) on Nov 3.
export const DSTTransition: Story = {
    args: {
        timezone: 'America/New_York',
        initialRange: {
            start: new Date(Date.UTC(2024, 10, 1, 14, 0)), // Nov 1 10:00 AM EDT
            end: new Date(Date.UTC(2024, 10, 5, 15, 0)),   // Nov 5 10:00 AM EST
        }
    },
};

// 3. Constraints - Min & Max bounds
export const ConstraintsMinMax: Story = {
    args: {
        timezone: 'America/Los_Angeles',
        minDate: new Date(Date.UTC(2024, 0, 10, 0, 0)), // Jan 10
        maxDate: new Date(Date.UTC(2024, 0, 25, 23, 59)), // Jan 25
        initialRange: {
            start: new Date(Date.UTC(2024, 0, 15, 12, 0)),
            end: null
        }
    },
};

// 4. Blackout Dates
export const BlackoutDates: Story = {
    args: {
        timezone: 'Asia/Tokyo',
        blackoutDates: [
            new Date(Date.UTC(2024, 5, 15)), // June 15
            new Date(Date.UTC(2024, 5, 16)), // June 16
            new Date(Date.UTC(2024, 5, 20)), // June 20
        ],
        initialRange: {
            start: new Date(Date.UTC(2024, 5, 1, 0, 0)),
            end: null
        }
    }
};

// 5. Tokyo Timezone (No DST, large offset)
export const TokyoTimezone: Story = {
    args: {
        timezone: 'Asia/Tokyo',
    },
};

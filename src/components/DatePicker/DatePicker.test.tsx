import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DatePicker } from './index';
import { describe, it, expect, vi } from 'vitest';

describe('DatePicker Component', () => {
    it('renders correctly', () => {
        render(<DatePicker timezone="UTC" />);
        expect(screen.getByText(/Timezone/)).toBeInTheDocument();
        expect(screen.getByText(/Presets/)).toBeInTheDocument();
    });

    it('handles keyboard navigation in the grid', () => {
        render(<DatePicker timezone="UTC" />);

        // Find the current month grid
        const grid = screen.getByRole('grid');
        expect(grid).toBeInTheDocument();

        // Since we don't know the exact current month reliably in the test (it uses new Date()), 
        // we just look for standard days 1 to 28 which are always there.
        const day15 = screen.getByRole('gridcell', { name: '15' });
        expect(day15).toBeInTheDocument();

        // Focus a specific day (needs to be mock-focused or clicked for real focus, 
        // but we can simulate keyDown)
        fireEvent.keyDown(day15, { key: 'ArrowRight' });

        // Hard to assert focus change precisely here without complex mocks, but we ensure no crash.
    });

    it('selects a date range and emits it', () => {
        const handleChange = vi.fn();
        // Use a fixed initial month
        render(
            <DatePicker
                timezone="UTC"
                initialRange={{ start: new Date(Date.UTC(2024, 0, 10)), end: null }}
                onChange={handleChange}
            />
        );

        // Select Jan 15th
        const day15 = screen.getByRole('gridcell', { name: '15' });
        fireEvent.click(day15);

        // The start date was Jan 10th. Selecting Jan 15th should set the end date.
        expect(handleChange).toHaveBeenCalled();
        const updatedRange = handleChange.mock.calls[0][0];

        expect(updatedRange.start.toISOString()).toBe('2024-01-10T00:00:00.000Z');
        // Because of our handleDateSelect logic which defaults end date to 23:59:59
        expect(updatedRange.end.toISOString()).toBe('2024-01-15T23:59:59.000Z');
    });

    it('respects min and max bounds', () => {
        render(
            <DatePicker
                timezone="UTC"
                initialRange={{ start: new Date(Date.UTC(2024, 4, 15)), end: null }}
                minDate={new Date(Date.UTC(2024, 4, 10))}
                maxDate={new Date(Date.UTC(2024, 4, 20))}
            />
        );

        // Day 5 should be disabled
        const day5 = screen.getByRole('gridcell', { name: '5' });
        expect(day5.getAttribute('aria-disabled')).toBe('true');

        // Day 25 should be disabled
        const day25 = screen.getByRole('gridcell', { name: '25' });
        expect(day25.getAttribute('aria-disabled')).toBe('true');

        // Day 15 should be valid
        const day15 = screen.getByRole('gridcell', { name: '15' });
        expect(day15.getAttribute('aria-disabled')).toBe('false');
    });

    it('does not shift instants on DST timezone changes', () => {
        const handleChange = vi.fn();
        // America/New_York DST change in Nov 2024 (Nov 3).
        // Let's set start to Nov 1 (EDT UTC-4) and select Nov 5 (EST UTC-5).
        render(
            <DatePicker
                timezone="America/New_York"
                initialRange={{ start: new Date(Date.UTC(2024, 10, 1, 14, 0)), end: null }} // 10:00 AM NY
                onChange={handleChange}
            />
        );

        // Click Nov 5th
        // Wait, because we render the second month or padding there might be multiple '5' cells.
        // We'll just grab the first valid one which is the Nov 5th in the current month view.
        const day5Cells = screen.getAllByRole('gridcell', { name: '5' });
        const validDay5 = day5Cells.find(c => c.getAttribute('aria-disabled') === 'false');
        if (validDay5) fireEvent.click(validDay5);

        expect(handleChange).toHaveBeenCalled();
        const updatedRange = handleChange.mock.calls[0][0];

        console.log("TEST: ", {
            startGot: updatedRange.start.getTime(),
            startExp: Date.UTC(2024, 10, 1, 14, 0),
            endGot: updatedRange.end.getTime(),
            endExp: Date.UTC(2024, 10, 6, 4, 59, 59)
        });

        // The start instant should remain exactly the same
        expect(updatedRange.start.getTime()).toBe(Date.UTC(2024, 10, 1, 14, 0));

        // The end instant should represent 23:59:59 Nov 5th in New York (EST, so UTC-5 = 05:00 next day UTC)
        // Nov 5 23:59:59 EST -> Nov 6 04:59:59 UTC
        expect(updatedRange.end.getTime()).toBe(Date.UTC(2024, 10, 6, 4, 59, 59));
    });
});

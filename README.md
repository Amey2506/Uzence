# React Zero-Dependency Timezone Date Range Picker

A fully-featured, accessible, zero-dependency date and time range picker component built with React, TypeScript, and Tailwind CSS. 

## Features
- **Zero Dependencies**: Relies purely on native JavaScript `Date` and the `Intl.DateTimeFormat` API for all timezone conversions and formatting. No `date-fns`, `moment`, or `dayjs`.
- **Timezone Aware**: Select dates and times deterministically across ANY IANA timezone (e.g. `America/New_York`, `Asia/Tokyo`).
- **DST Safe**: Intelligently handles Daylight Saving Time boundaries without unexpected instant shifting.
- **Constraints**: Support for Minimum / Maximum bounding dates, along with specific Blackout Date arrays.
- **Accessible (100% a11y)**: Operable entirely by keyboard with full ARIA mapping (roaming `tabindex`, `aria-selected`, `aria-disabled`). Scanned locally with `axe-core` and passed with 0 violations.
- **Design**: Built on top of Tailwind CSS for streamlined styling customization.
- **Presets**: Dynamically localizes timeframe queries like "Last 7 Days" directly to the offset context.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server for Storybook:**
   ```bash
   npm run storybook
   ```
   *This will run Storybook on `http://localhost:6006` where you can view interactive documentation and tests for constraints, timezones, and DST transitions.*

3. **Run tests:**
   ```bash
   npm run test
   ```
   *Tests execute Vitest assertions over JSDOM validating the component rendering and DST math calculations.*

4. **Run accessibility report:**
   ```bash
   npx vitest run src/components/DatePicker/DatePicker.a11y.test.tsx
   ```

## Integration

To integrate this directly into your own project, pull the `src/components/DatePicker`, `src/hooks`, and `src/utils` directories directly into your codebase. They are standalone environments!

### Basic Usage

```tsx
import React, { useState } from 'react';
import { DatePicker } from './components/DatePicker';
import type { DateRange } from './hooks/useDatePickerState';

const App = () => {
  const [range, setRange] = useState<DateRange>({ start: null, end: null });

  return (
    <div className="p-8">
      <DatePicker 
        timezone="America/New_York"
        initialRange={range}
        onChange={setRange} 
      />
    </div>
  );
}
```

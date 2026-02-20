import { toTargetTimezoneParts, fromTargetTimezoneParts } from './src/utils/dateUtils.js';

// Setup America/New_York
const tz = "America/New_York";
// Nov 1 14:00 UTC = 10:00 AM EDT
const d1 = new Date(Date.UTC(2024, 10, 1, 14, 0));
const p1 = toTargetTimezoneParts(d1, tz);
console.log("Nov 1 Parts:", p1);

// We want Nov 5 23:59:59 EST
const targetParts = {
    year: 2024,
    month: 10, // 0-indexed November
    day: 5,
    hour: 23,
    minute: 59,
    second: 59
};

const d2 = fromTargetTimezoneParts(targetParts, tz);
console.log("From Parts Result Time:", d2.getTime());
console.log("From Parts Result ISO:", d2.toISOString());
console.log("Expected Time:", Date.UTC(2024, 10, 6, 4, 59, 59));

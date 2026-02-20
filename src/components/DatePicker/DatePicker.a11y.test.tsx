import { render } from '@testing-library/react';
import { DatePicker } from './index';
import { axe } from 'jest-axe';
import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

describe('DatePicker Accessibility', () => {
    it('should have no accessibility violations', async () => {
        const { container } = render(<DatePicker timezone="UTC" />);
        const results = await axe(container);

        // Write the report to a file
        const jsonPath = path.resolve(process.cwd(), 'a11y-report.json');
        fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2));

        // Generate a Markdown summary
        const mdReport = `# Accessibility Report
        
## Violations: ${results.violations.length}
## Passes: ${results.passes.length}
## Incomplete: ${results.incomplete.length}

${results.violations.length > 0
                ? results.violations.map(v => `- **${v.id}** (${v.impact}): ${v.description}\n  Nodes: ${v.nodes.length}`).join('\n')
                : 'No violations found. Great job!'}
`;
        const mdPath = path.resolve(process.cwd(), 'a11y-report.md');
        fs.writeFileSync(mdPath, mdReport);

        expect(results.violations.length).toBe(0);
    }, 30000);
});

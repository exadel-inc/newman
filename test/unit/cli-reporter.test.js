const expect = require('chai').expect;

describe('CLI reporter statistics table', function () {
    const CLIReporter = require('../../lib/reporters/cli'),
        tracker = { total: 1, pending: 0, failed: 0 },
        stats = (assertions) => {
            return {
                iterations: tracker,
                requests: tracker,
                testScripts: tracker,
                prerequestScripts: tracker,
                assertions: assertions
            };
        };

    it('should report the number of skipped assertions', function () {
        const table = CLIReporter.parseStatistics(stats({ total: 4, pending: 0, failed: 1, skipped: 1 }),
            null, null, { color: 'off' });

        expect(table.toString()).to.match(/skipped assertions: 1/);
    });

    it('should not report skipped assertions when there are none', function () {
        const table = CLIReporter.parseStatistics(stats({ total: 4, pending: 0, failed: 1 }),
            null, null, { color: 'off' });

        expect(table.toString()).to.not.match(/skipped/);
    });
});

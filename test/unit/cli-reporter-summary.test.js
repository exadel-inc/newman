const expect = require('chai').expect,
    colors = require('colors/safe'),
    CLIReporter = require('../../lib/reporters/cli');

describe('CLI reporter summary', function () {
    const metric = { total: 1, failed: 0, pending: 0 },
        stats = {
            iterations: metric,
            requests: metric,
            testScripts: metric,
            prerequestScripts: metric,
            assertions: metric
        },
        options = { color: 'off' },
        labels = (table) => { return table.map((row) => { return colors.strip(row[0]); }); };

    it('should show all statistics rows by default', function () {
        expect(labels(CLIReporter.parseStatistics(stats, null, null, options)))
            .to.eql(['iterations', 'requests', 'test-scripts', 'prerequest-scripts', 'assertions']);
    });

    it('should exclude rows given as a comma separated string', function () {
        expect(labels(CLIReporter.parseStatistics(stats, null, null, options,
            'iterations,test-scripts,prerequest-scripts'))).to.eql(['requests', 'assertions']);
    });

    it('should exclude rows given as an array', function () {
        expect(labels(CLIReporter.parseStatistics(stats, null, null, options, ['requests'])))
            .to.eql(['iterations', 'test-scripts', 'prerequest-scripts', 'assertions']);
    });
});

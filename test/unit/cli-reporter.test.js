const EventEmitter = require('events'),
    sinon = require('sinon'),
    expect = require('chai').expect,

    CLIReporter = require('../../lib/reporters/cli');

describe('CLI reporter', function () {
    afterEach(function () {
        sinon.restore();
    });

    it('should only report the summary and failures with summaryOnly option', function () {
        const emitter = new EventEmitter(),
            run = { stats: {}, timings: {}, transfers: {}, failures: [{}] },
            write = sinon.stub(process.stdout, 'write');

        sinon.stub(CLIReporter, 'parseStatistics').returns('summary-table');
        sinon.stub(CLIReporter, 'parseFailures').returns('failures-table');

        CLIReporter(emitter, { summaryOnly: true }, { collection: { name: 'test' } });
        emitter.listeners('done')[0].call({ summary: { run } });
        write.restore();

        expect(emitter.eventNames()).to.eql(['done']);
        expect(write.args.join('')).to.contain('summary-table');
        expect(write.args.join('')).to.contain('failures-table');
    });
});

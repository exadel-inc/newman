const sinon = require('sinon'),
    expect = require('chai').expect,
    newman = require('../../');

describe('External reporter', function () {
    beforeEach(function () {
        sinon.replace(console, 'warn', sinon.fake());
    });

    afterEach(function () {
        sinon.restore();
    });

    it('warns when not found', function (done) {
        newman.run({
            collection: 'test/fixtures/run/single-get-request.json',
            reporters: ['unknownreporter']
        }, function (err) {
            expect(err).to.be.null;
            expect(console.warn.called).to.be.true;
            expect(console.warn.calledWith('newman: could not find "unknownreporter" reporter')).to.be.true;

            done();
        });
    });

    it('does not log the load error when not verbose', function (done) {
        newman.run({
            collection: 'test/fixtures/run/single-get-request.json',
            reporters: ['unknownreporter']
        }, function (err) {
            expect(err).to.be.null;
            expect(console.warn.calledWithMatch(sinon.match.instanceOf(Error))).to.be.false;

            done();
        });
    });

    it('logs the load error in verbose mode', function (done) {
        newman.run({
            collection: 'test/fixtures/run/single-get-request.json',
            reporters: ['unknownreporter'],
            verbose: true
        }, function (err) {
            expect(err).to.be.null;
            expect(console.warn.calledWithMatch(sinon.match.instanceOf(Error)
                .and(sinon.match.has('code', 'MODULE_NOT_FOUND')))).to.be.true;

            done();
        });
    });
});

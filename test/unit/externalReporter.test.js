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
        const spaceHint = '  ensure that there are no spaces around the commas between reporter names';

        newman.run({
            collection: 'test/fixtures/run/single-get-request.json',
            reporters: ['unknownreporter']
        }, function (err) {
            expect(err).to.be.null;
            expect(console.warn.called).to.be.true;
            expect(console.warn.calledWith('newman: could not find "unknownreporter" reporter')).to.be.true;
            expect(console.warn.calledWith(spaceHint)).to.be.false;

            done();
        });
    });

    it('hints about spaces when reporter names are separated by a comma and a space', function (done) {
        newman.run({
            collection: 'test/fixtures/run/single-get-request.json',
            reporters: [' cli', '']
        }, function (err) {
            expect(err).to.be.null;
            expect(console.warn.calledWith('newman: could not find " cli" reporter')).to.be.true;
            expect(console.warn.calledWith('newman: could not find "" reporter')).to.be.true;
            expect(console.warn.getCalls().filter((call) => {
                return call.calledWith('  ensure that there are no spaces around the commas between reporter names');
            })).to.have.lengthOf(2);

            done();
        });
    });
});

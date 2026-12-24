const sinon = require('sinon'),
    expect = require('chai').expect,

    exportFile = require('../../lib/run/export-file');

describe('export-file module', function () {
    afterEach(function () {
        sinon.restore();
    });

    it('should write the content to stdout when path is /dev/stdout', function (done) {
        const write = sinon.stub(process.stdout, 'write').callsFake((chunk, cb) => { cb(); });

        exportFile({ path: '/dev/stdout', content: { a: 1 } }, function (err) {
            const written = write.firstCall && write.firstCall.args[0];

            sinon.restore();
            expect(err).to.not.be.ok;
            expect(written).to.equal(JSON.stringify({ a: 1 }, 0, 2));
            done();
        });
    });
});

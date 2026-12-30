const expect = require('chai').expect;

describe('CLI reporter only failures', function () {
    it('should not print the output of passed requests', function (done) {
        exec('node ./bin/newman.js run test/fixtures/run/single-get-request.json --reporter-cli-only-failures',
            function (code, stdout, stderr) {
                expect(code, 'should have exit code of 0').to.equal(0);
                expect(stderr).to.be.empty;
                expect(stdout).to.not.match(/response\s+code\s+is\s+200/);
                expect(stdout).to.not.contain('postman-echo.com/get');

                done(code);
            });
    });

    it('should print the output of failed requests', function (done) {
        exec('node ./bin/newman.js run test/fixtures/run/single-request-failing.json --reporter-cli-only-failures',
            function (code, stdout) {
                expect(code, 'should have exit code of 1').to.equal(1);
                expect(stdout).to.contain('Status Code Test');
                expect(stdout).to.match(/response\s+code\s+is\s+200/);

                done();
            });
    });
});

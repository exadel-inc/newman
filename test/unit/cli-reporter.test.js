const EventEmitter = require('events'),
    sinon = require('sinon'),
    expect = require('chai').expect,
    sdk = require('postman-collection'),
    CLIReporter = require('../../lib/reporters/cli');

describe('CLI reporter verbose body output', function () {
    const body = 'a'.repeat(2047) + 'TAIL' + 'b'.repeat(1000),

        printBody = function (reporterOptions) {
            const emitter = new EventEmitter();
            let output = '';

            CLIReporter(emitter, reporterOptions, { verbose: true, color: 'off', disableUnicode: true });
            sinon.replace(process.stdout, 'write', (chunk) => {
                output += chunk;

                return true;
            });

            try {
                emitter.emit('request', null, {
                    request: new sdk.Request({ url: 'https://example.com', method: 'POST', body: {
                        mode: 'raw', raw: body } }),
                    response: new sdk.Response({ code: 500, body: body })
                });
            }
            finally {
                sinon.restore();
            }

            return output.replace(/\s*\|\s*/g, '').replace(/\s/g, '');
        };

    it('should truncate large bodies by default', function () {
        const output = printBody({});

        expect(output).to.not.contain('TAIL');
        expect(output).to.contain('(showing');
    });

    it('should not truncate bodies when noTruncate is set', function () {
        const output = printBody({ noTruncate: true }),
            expected = body.replace(/\s/g, '');

        expect(output).to.not.contain('(showing');
        // request and response bodies are both printed in full
        expect(output.split(expected)).to.have.lengthOf(3);
    });
});

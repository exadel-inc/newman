const EventEmitter = require('events'),
    sinon = require('sinon'),
    expect = require('chai').expect,
    sdk = require('postman-collection'),
    PostmanCLIReporter = require('../../lib/reporters/cli');

describe('CLI reporter log responses', function () {
    const RESPONSE_META = /\[200 OK, .*, 10ms\]/,
        collection = new sdk.Collection({ item: [{ name: 'r1', request: 'https://postman-echo.com/get' }] }),
        item = collection.items.idx(0),
        response = new sdk.Response({ code: 200, body: 'ok', responseTime: 10 });

    /**
     * Runs a single item through the CLI reporter and returns what it printed.
     *
     * @param {String} logResponses - The `logResponses` run option.
     * @param {Boolean} failed - Whether the item has a failing assertion.
     * @returns {String} - The printed output.
     */
    function runItem (logResponses, failed) {
        const emitter = new EventEmitter();

        emitter.summary = { run: { failures: [] } };
        PostmanCLIReporter(emitter, {}, {
            collection: collection,
            logResponses: logResponses,
            disableUnicode: true,
            color: 'off'
        });

        sinon.stub(process.stdout, 'write');
        try {
            emitter.emit('beforeItem', null, { item });
            emitter.emit('beforeRequest', null, { request: item.request, item: item });
            emitter.emit('request', null, { request: item.request, response: response, item: item });
            emitter.emit('assertion', failed ? { message: 'fail' } : null, { assertion: 'test' });
            emitter.emit('item', null, { item });

            return process.stdout.write.args.map((args) => { return args[0]; }).join('');
        }
        finally {
            process.stdout.write.restore();
        }
    }

    it('should log responses of all requests by default', function () {
        expect(runItem(undefined, false)).to.match(RESPONSE_META);
    });

    it('should not log responses with `none`', function () {
        expect(runItem('none', true)).to.not.match(RESPONSE_META);
    });

    it('should log responses of failed requests only with `failed`', function () {
        expect(runItem('failed', false)).to.not.match(RESPONSE_META);
        expect(runItem('failed', true)).to.match(RESPONSE_META);
    });
});

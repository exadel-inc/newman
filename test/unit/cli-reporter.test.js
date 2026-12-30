const EventEmitter = require('events'),
    sinon = require('sinon'),
    expect = require('chai').expect,
    sdk = require('postman-collection'),

    PostmanCLIReporter = require('../../lib/reporters/cli');

describe('CLI reporter', function () {
    describe('onlyFailures option', function () {
        it('should print the output of failed items only', function () {
            const collection = new sdk.Collection({
                    item: [{ name: 'passing request' }, { name: 'failing request' }]
                }),
                emitter = new EventEmitter(),
                write = sinon.stub(process.stdout, 'write'),
                run = (item, err) => {
                    emitter.emit('beforeItem', null, { item });
                    err && emitter.summary.run.failures.push({ error: err });
                    emitter.emit('assertion', err, { assertion: item.name + ' assertion' });
                    emitter.emit('item', null, { item });
                };

            let output;

            try {
                emitter.summary = { run: { failures: [] } };
                PostmanCLIReporter(emitter, { onlyFailures: true, noBanner: true }, {
                    collection: collection,
                    color: 'off'
                });
                run(collection.items.idx(0));
                run(collection.items.idx(1), new Error('failed'));
            }
            finally {
                write.restore();
            }

            output = write.args.join('');

            expect(output).to.not.include('passing request');
            expect(output).to.include('failing request');
            expect(output).to.include('failing request assertion');
        });
    });
});

const EventEmitter = require('events'),

    sdk = require('postman-collection'),
    expect = require('chai').expect,

    JunitReporter = require('../../lib/reporters/junit');

describe('JUnit reporter classname', function () {
    var collection = new sdk.Collection({
            info: { name: 'Combined' },
            item: [{
                name: 'Case One',
                item: [{
                    name: 'Step A',
                    item: [{ id: 'req-1', name: 'Get user', request: 'https://example.com' }]
                }]
            }, { id: 'req-2', name: 'Top level', request: 'https://example.com' }]
        }),

        /**
         * Runs the JUnit reporter against a fake run and returns the generated XML.
         *
         * @param {Object} options - JUnit reporter options.
         * @returns {String} - The XML report.
         */
        report = function (options) {
            var emitter = new EventEmitter();

            emitter.exports = [];
            emitter.summary = {
                collection: collection,
                run: {
                    stats: { tests: { total: 2 } },
                    timings: { started: Date.now() },
                    executions: ['req-1', 'req-2'].map(function (id) {
                        return {
                            id: id,
                            item: { id },
                            cursor: { iteration: 0 },
                            assertions: [{ assertion: 'status is 200' }]
                        };
                    })
                }
            };

            JunitReporter(emitter, options);
            emitter.emit('beforeDone');

            return emitter.exports[0].content;
        };

    it('should use the camel-cased full path by default', function () {
        var xml = report({});

        expect(xml).to.include('classname="CaseOneStepAGetUser"');
        expect(xml).to.include('classname="TopLevel"');
    });

    it('should prefix the request with up to classnameDepth folders, separated by dots', function () {
        // the CLI passes reporter options as strings, depth beyond the folder count uses all folders
        var xml = report({ classnameDepth: '5' });

        expect(report({ classnameDepth: 1 })).to.include('classname="CaseOne.GetUser"');

        expect(xml).to.include('classname="CaseOne.StepA.GetUser"');
        expect(xml).to.include('classname="TopLevel"');
    });
});

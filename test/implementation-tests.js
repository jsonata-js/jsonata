/**
 * © Copyright IBM Corp. 2016 All Rights Reserved
 *   Project name: JSONata
 *   This project is licensed under the MIT License, see LICENSE
 *
 * The files in this directory are tests that aren't really portable
 * to other implementations for various reasons but they are included
 * in order to achieve 100% coverage for this implementation.
 */

"use strict";

var jsonata = require("../src/jsonata");
var chai = require("chai");
var chaiAsPromised = require("chai-as-promised");
chai.use(chaiAsPromised);
var expect = chai.expect;

var testdata1 = {
    "foo": {
        "bar": 42,
        "blah": [{"baz": {"fud": "hello"}}, {"baz": {"fud": "world"}}, {"bazz": "gotcha"}],
        "blah.baz": "here"
    }, "bar": 98
};

var testdata2 = {
    Account: {
        "Account Name": "Firefly",
        Order: [
            {
                OrderID: "order103",
                Product: [
                    {
                        "Product Name": "Bowler Hat",
                        ProductID: 858383,
                        SKU: "0406654608",
                        Description: {
                            Colour: "Purple",
                            Width: 300,
                            Height: 200,
                            Depth: 210,
                            Weight: 0.75
                        },
                        Price: 34.45,
                        Quantity: 2
                    },
                    {
                        "Product Name": "Trilby hat",
                        ProductID: 858236,
                        SKU: "0406634348",
                        Description: {
                            Colour: "Orange",
                            Width: 300,
                            Height: 200,
                            Depth: 210,
                            Weight: 0.6
                        },
                        Price: 21.67,
                        Quantity: 1
                    }
                ]
            },
            {
                OrderID: "order104",
                Product: [
                    {
                        "Product Name": "Bowler Hat",
                        ProductID: 858383,
                        SKU: "040657863",
                        Description: {
                            Colour: "Purple",
                            Width: 300,
                            Height: 200,
                            Depth: 210,
                            Weight: 0.75
                        },
                        Price: 34.45,
                        Quantity: 4
                    },
                    {
                        ProductID: 345664,
                        SKU: "0406654603",
                        "Product Name": "Cloak",
                        Description: {
                            Colour: "Black",
                            Width: 30,
                            Height: 20,
                            Depth: 210,
                            Weight: 2.0
                        },
                        Price: 107.99,
                        Quantity: 1
                    }
                ]
            }
        ]
    }
};

describe("Functions with side-effects", () => {
    describe("Evaluator - function: millis", function() {
        describe("$millis() returns milliseconds since the epoch", function() {
            it("should return result object", function() {
                var expr = jsonata("$millis()");
                // 27 Sep 2016, first commit to JSONata
                expect(expr.evaluate(testdata2)).to.eventually.be.above(
                    1474934400
                );
            });
        });

        describe("$millis() always returns same value within an expression", function() {
            it("should return result object", function() {
                var expr = jsonata(
                    '{"now": $millis(), "delay": $sum([1..10000]), "later": $millis()}.(now = later)'
                );
                expect(expr.evaluate(testdata2)).to.eventually.equal(true);
            });
        });

        describe("$millis() returns different timestamp for subsequent evaluate() calls", function() {
            it("should return result object", async function() {
                var expr = jsonata("$millis()");
                var result = await expr.evaluate(testdata2);
                await new Promise((resolve) => setTimeout(resolve, 2));
                var result2 = await expr.evaluate(testdata2);
                expect(result).to.not.equal(result2);
            });
        });
    });

    describe("$now() returns timestamp", function() {
        it("should return result object", function() {
            var expr = jsonata("$now()");
            var result = expr.evaluate(testdata2);
            // follows this pattern - "2017-05-09T10:10:16.918Z"
            expect(result).to.eventually.match(
                /^\d\d\d\d-\d\d-\d\dT\d\d:\d\d:\d\d.\d\d\dZ$/
            );
        });
    });

    describe("$now() returns timestamp with defined format", function() {
        it("should return result object", function() {
            var expr = jsonata("$now('[h]:[M01][P] [z]')");
            var result = expr.evaluate(testdata2);
            // follows this pattern - "10:23am GMT+00:00"
            expect(result).to.eventually.match(/^\d?\d:\d\d[ap]m GMT\+00:00$/);
        });
    });

    describe("$now() returns timestamp with defined format and timezone", function() {
        it("should return result object", function() {
            var expr = jsonata("$now('[h]:[M01][P] [z]', '-0500')");
            var result = expr.evaluate(testdata2);
            // follows this pattern - "10:23am GMT-05:00"
            expect(result).to.eventually.match(/^\d?\d:\d\d[ap]m GMT-05:00$/);
        });
    });

    describe("$now() always returns same value within an expression", function() {
        it("should return result object", async function() {
            var expr = jsonata('{"now": $now(), "delay": $sum([1..10000]), "later": $now()}.(now = later)');
            var result = await expr.evaluate(testdata2);
            var expected = true;
            expect(result).to.deep.equal(expected);
        });
    });

    describe("$now() returns different timestamp for subsequent evaluate() calls", function() {
        it("should return result object", async function() {
            var expr = jsonata("$now()");
            var result = await expr.evaluate(testdata2);
            await new Promise((resolve) => setTimeout(resolve, 2));
            var result2 = await expr.evaluate(testdata2);
            expect(result).to.not.equal(result2);
        });
    });

    describe("$millis() and $now() are not affected by an overlapping evaluate() call", function() {
        it("should return the same value within each evaluation", async function() {
            var expr = jsonata("($m := $millis(); $n := $now(); $pause($m); [$m = $millis(), $n = $now()])");
            var paused, release;
            var reached = new Promise((resolve) => { paused = resolve; });
            var resume = new Promise((resolve) => { release = resolve; });
            // the first evaluation suspends part way through, until released
            var first = expr.evaluate(testdata2, {
                pause: function(millis) {
                    paused(millis);
                    return resume;
                }
            });
            var firstMillis = await reached;
            // make sure the overlapping evaluation captures a later timestamp
            while (Date.now() <= firstMillis) {
                await new Promise((resolve) => setTimeout(resolve, 1));
            }
            var secondMillis;
            var second = await expr.evaluate(testdata2, {
                pause: function(millis) {
                    secondMillis = millis;
                }
            });
            release();
            expect(secondMillis).to.be.above(firstMillis);
            expect(second).to.deep.equal([true, true]);
            expect(await first).to.deep.equal([true, true]);
        });
    });

    describe("$millis() returns milliseconds since the epoch", function() {
        it("should return result object", function() {
            var expr = jsonata("$millis()");
            // 27 Sep 2016, first commit to JSONata
            expect(expr.evaluate(testdata2)).to.eventually.be.above(1474934400);
        });
    });

    describe("Evaluator - functions: random", function() {
        describe('random number")', function() {
            it("should return result object", async function() {
                var expr = jsonata("$random()");
                var result = await expr.evaluate();
                var expected = result >= 0 && result < 1;
                expect(expected).to.equal(true);
            });
        });

        describe('consequetive random numbers should be different")', function() {
            it("should return result object", function() {
                var expr = jsonata("$random() = $random()");
                var expected = false;
                expect(expr.evaluate()).to.eventually.deep.equal(expected);
            });
        });
    });
});

describe("Tests that rely on JavaScript-style object traversal", () => {
    // A JSON object is an unordered list of key-value pairs.
    // When traversing an object, the entries may be returned
    // in a non-deterministic order (depending on the language).
    // The following tests assume a traversal order which works
    // in JavaScript but may not apply to other languages.
    // See https://github.com/jsonata-js/jsonata/issues/179.
    describe('foo.*[0]', function () {
        it('should return result object', async function () {
            var expr = jsonata("foo.*[0]");
            var result = await expr.evaluate(testdata1);
            var expected = 42;
            expect(result).to.deep.equal(expected);
        });
    });

    describe('**[2]', function () {
        it('should return result object', async function () {
            var expr = jsonata("**[2]");
            var result = await expr.evaluate(testdata2);
            var expected = "Firefly";
            expect(result).to.deep.equal(expected);
        });
    });
});

describe("Tests that use the $clone() function", () => {
    // $clone() allows jsonata-js to play nicely with Node-RED.
    // It's not part of the JSONata standard.
    // See https://github.com/jsonata-js/jsonata/issues/207.
    describe('clone undefined', function () {
        it('should return undefined', async function () {
            var expr = jsonata('$clone(foo)');
            var result = await expr.evaluate(testdata2);
            var expected = undefined;
            expect(result).to.deep.equal(expected);
        });
    });

    describe('clone empty object', function () {
        it('should return empty object', async function () {
            var expr = jsonata('$clone({})');
            var result = await expr.evaluate(testdata2);
            var expected = {};
            expect(result).to.deep.equal(expected);
        });
    });

    describe('clone object', function () {
        it('should return same object', async function () {
            var expr = jsonata('$clone({"a": 1})');
            var result = await expr.evaluate(testdata2);
            var expected = {"a": 1};
            expect(result).to.deep.equal(expected);
        });
    });

    describe("transform expression with overridden $clone function", function() {
        it("should return result object", async function() {
            var expr = jsonata('Account ~> |Order|{"Product":"blah"},nomatch|');
            var count = 0;
            expr.registerFunction("clone", function(arg) {
                count++;
                return JSON.parse(JSON.stringify(arg));
            });
            var result = await expr.evaluate(testdata2);
            var expected = {
                "Account Name": "Firefly",
                Order: [
                    {
                        OrderID: "order103",
                        Product: "blah"
                    },
                    {
                        OrderID: "order104",
                        Product: "blah"
                    }
                ]
            };
            expect(result).to.deep.equal(expected);
            expect(count).to.equal(1);
        });
    });

    describe('transform expression with overridden $clone value', function () {
        it('should use the built-in $clone and succeed (expression-level override is ignored for security)', async function () {
            // Previously this threw T2013, but the fix for issue #859 changed the lookup to use
            // environment.base so that expression-level $clone bindings can no longer shadow the
            // built-in and be weaponised.  The transform should now succeed using the built-in.
            var expr = jsonata('( $clone := 5; $ ~> |Account.Order.Product|{"blah":"foo"}| )');
            var result = await expr.evaluate(testdata2);
            expect(result).to.have.property('Account');
        });
        it('should throw T2013 if the host overrides $clone with a non-function', async function () {
            // a transform uses the clone provided by the host (via assign/registerFunction), so if that
            // is not a function, the transform can't make a copy to work on
            var expr = jsonata('( $ ~> |Account.Order.Product|{"blah":"foo"}| )');
            expr.assign('clone', 5);
            await expect(
                expr.evaluate(testdata2)
            ).to.eventually.be.rejected.to.deep.contain({ code: "T2013" });
        });
    });
});

describe("Tests that an error names the function it comes from, whatever was evaluated before", () => {
    it("names the comparator of $sort after an expression has called it by another name", async () => {
        await expect(jsonata('($b := $boolean; $b(1, 2))').evaluate({})).to.be.rejected;
        let error;
        try {
            await jsonata('$sort([3, 1, 2], $boolean)').evaluate({});
        } catch (err) {
            error = err;
        }
        expect(error.token).to.equal('boolean');
    });

    it("gives an error the position of its own call when another evaluation calls the same function meanwhile", async () => {
        const wait = ms => () => new Promise(resolve => setTimeout(resolve, ms));
        // $single raises D3138 after awaiting its callbacks, while the second evaluation calls $single elsewhere
        const first = jsonata('$single([1, 2], function($v) { ($w(); true) })').evaluate(null, {w: wait(20)});
        const second = jsonata('($w(); 1 + $single([5]))').evaluate(null, {w: wait(5)});
        const [error, result] = await Promise.all([first.then(() => undefined, err => err), second]);
        expect(result).to.equal(6);
        expect(error).to.deep.contain({code: "D3138", position: 8});
    });

    it("names the comparator of $sort after an expression has called it by another name in a tail call", async () => {
        await expect(jsonata('($b := $boolean; $f := function() { $b(1, 2) }; $f())').evaluate({})).to.be.rejected;
        let error;
        try {
            await jsonata('$sort([3, 1, 2], $boolean)').evaluate({});
        } catch (err) {
            error = err;
        }
        expect(error.token).to.equal('boolean');
    });
});

describe("Tests that bind Javascript functions", () => {
    // These involve binding of functions
    describe("Override implementation of $now()", function() {
        it("should return result object", async function() {
            var expr = jsonata("$now()");
            expr.registerFunction("now", function() {
                return "time for tea";
            });
            var result = await expr.evaluate(testdata2);
            expect(result).to.equal("time for tea");
        });
    });

    // Issue #261. Previously we would attempt to assign to the read-only `message` property,
    // causing an unrelated `TypeError` to be thrown instead
    describe("function throws a `DOMException` with a read-only `message` property", function() {
        /**
         * `DOMException` is not available in our testing environment. Additionally, we can't
         * just import the `domexception` module since it doesn't work on Node.js v4, which
         * we still support. So, here's a fake skeleton implementation which has the relevant
         * qualities we need to reproduce the bug, most importantly a read-only `message`
         * property
         * @param {string} message - Error message
         * @constructor
         */
        function DOMException (message) {
            Object.defineProperty(this, "message", {
                get() {
                    return message;
                },
                enumerable: true,
                configurable: true
            });
        }

        Object.setPrototypeOf(DOMException.prototype, Error.prototype);

        it("rethrows correctly", function() {
            var expr = jsonata("$throwDomEx()");
            expr.registerFunction("throwDomEx", function() {
                throw new DOMException('Here is my message');
            });
            expect(expr.evaluate({}))
                .to.eventually.be.rejectedWith(DOMException)
                .to.deep.contain({
                    message: "Here is my message",
                    position: 12,
                    token: "throwDomEx",
                });
        });
    });

    describe("map a user-defined Javascript function with signature", function() {
        it("should return result object", async function() {
            var expr = jsonata("$map([1,4,9,16], $squareroot)");
            expr.registerFunction(
                "squareroot",
                function(num) {
                    return Math.sqrt(num);
                },
                "<n:n>"
            );
            var result = await expr.evaluate(testdata2);
            var expected = [1, 2, 3, 4];
            expect(result).to.deep.equal(expected);
        });
    });
    describe("map a user-defined Javascript function with undefined signature", function() {
        it("should return result object", async function() {
            var expr = jsonata("$map([1,4,9,16], $squareroot)");
            expr.registerFunction("squareroot", function(num) {
                return Math.sqrt(num);
            });
            var result = await expr.evaluate(testdata2);
            var expected = [1, 2, 3, 4];
            expect(result).to.deep.equal(expected);
        });
    });

    describe("map a user-defined Javascript function", function() {
        it("should return result object", async function() {
            var expr = jsonata("$map([1,4,9,16], $squareroot)");
            expr.assign("squareroot", function(num) {
                return Math.sqrt(num);
            });
            var result = await expr.evaluate(testdata2);
            var expected = [1, 2, 3, 4];
            expect(result).to.deep.equal(expected);
        });
    });

    describe("$filter with a user-defined Javascript function", function() {
        it("should return result object", async function() {
            var expr = jsonata("$filter([1,4,9,16], $even)");
            expr.assign("even", function(num) {
                return num % 2 === 0;
            });
            var result = await expr.evaluate(testdata2);
            var expected = [4, 16];
            expect(result).to.deep.equal(expected);
        });
    });

    describe("$sift with a user-defined Javascript function", function() {
        it("should return result object", async function() {
            var expr = jsonata("$sift({'one': 1, 'four': 4, 'nine': 9, 'sixteen': 16}, $even)");
            expr.assign("even", function(num) {
                return num % 2 === 0;
            });
            var result = await expr.evaluate(testdata2);
            var expected = {'four': 4, 'sixteen': 16};
            expect(result).to.deep.equal(expected);
        });
    });

    describe("$each with a user-defined Javascript function", function() {
        it("should return result object", async function() {
            var expr = jsonata("$each({'one': 1, 'four': 4, 'nine': 9, 'sixteen': 16}, $squareroot)");
            expr.assign("squareroot", function(num) {
                return Math.sqrt(num);
            });
            var result = await expr.evaluate(testdata2);
            var expected = [1, 2, 3, 4];
            expect(result).to.deep.equal(expected);
        });
    });

    describe("Partially apply user-defined Javascript function", function() {
        it("should return result object", async function() {
            var expr = jsonata(
                "(" +
                    "  $firstn := $substr(?, 0, ?);" +
                    "  $first5 := $firstn(?, 5);" +
                    '  $first5("Hello World")' +
                    ")"
            );
            expr.assign("substr", function(str, start, len) {
                return str.substr(start, len);
            });
            var result = await expr.evaluate(testdata2);
            var expected = "Hello";
            expect(result).to.deep.equal(expected);
        });
    });

    describe("User defined matchers", function() {
        var repeatingLetters = function(char, repeat) {
            // custom matcher to match `repeat` contiguous occurrences of `char`
            var chars = char.repeat(repeat);
            var match = function(str, offset) {
                var pos = str.indexOf(chars, (offset || 0));
                if (pos === -1) {
                    return;
                } else {
                    return {
                        match: chars,
                        start: pos,
                        end: pos + chars.length,
                        groups: [],
                        next: function () {
                            return match(str, pos + chars.length);
                        }
                    };
                }
            };
            return match;
        };

        it("should match using a custom matcher", async function() {
            var expr = jsonata("$match('LLANFAIRPWLLGWYNGYLLGOGERYCHWYRNDROBWLLLLANTYSILIOGOGOGOCH', $repeatingLetters('L', 2))");
            expr.registerFunction("repeatingLetters", repeatingLetters);
            var result = await expr.evaluate();
            var expected = [
                {"match": "LL", "index": 0, "groups": []},
                {"match": "LL", "index": 10, "groups": []},
                {"match": "LL", "index": 18, "groups": []},
                {"match": "LL", "index": 37, "groups": []},
                {"match": "LL", "index": 39, "groups": []}
            ];
            expect(result).to.deep.equal(expected);
        });

        it("should split using a custom matcher", async function() {
            var expr = jsonata("$split('LLANFAIRPWLLGWYNGYLLGOGERYCHWYRNDROBWLLLLANTYSILIOGOGOGOCH', $repeatingLetters('L', 2))");
            expr.registerFunction("repeatingLetters", repeatingLetters);
            var result = await expr.evaluate();
            var expected = ["","ANFAIRPW","GWYNGY","GOGERYCHWYRNDROBW","","ANTYSILIOGOGOGOCH"];
            expect(result).to.deep.equal(expected);
        });

        it("should replace using a custom matcher", async function() {
            var expr = jsonata("$replace('LLANFAIRPWLLGWYNGYLLGOGERYCHWYRNDROBWLLLLANTYSILIOGOGOGOCH', $repeatingLetters('L', 2), 'Ỻ')");
            expr.registerFunction("repeatingLetters", repeatingLetters);
            var result = await expr.evaluate();
            var expected = "ỺANFAIRPWỺGWYNGYỺGOGERYCHWYRNDROBWỺỺANTYSILIOGOGOGOCH";
            expect(result).to.deep.equal(expected);
        });

        it("should test inclusion using a custom matcher", async function() {
            var expr = jsonata("$contains('LLANFAIRPWLLGWYNGYLLGOGERYCHWYRNDROBWLLLLANTYSILIOGOGOGOCH', $repeatingLetters('L', 4))");
            expr.registerFunction("repeatingLetters", repeatingLetters);
            var result = await expr.evaluate();
            var expected = true;
            expect(result).to.deep.equal(expected);
        });

    });

    describe('User defined higher-order functions', () => {
        var myfunc = async (arr, fn) => 2 * (await fn(arr));

        var startsWith = function(str) {
            // returns a function that returns true if its argument starts with the string `str`
            return (arg) => {
                return arg.startsWith(str);
            };
        };

        it('should be able to invoke a built-in function passed as an argument', async () => {
            var expr = jsonata("$myfunc([1,2,3], $sum)");
            expr.registerFunction('myfunc', myfunc);
            var result = await expr.evaluate();
            var expected = 12;
            expect(result).to.deep.equal(expected);
        });

        it('should be able to invoke a lambda function passed as an argument', async () => {
            var expr = jsonata("$myfunc([1,2,3], λ($arr) { $arr[1] + $arr[2] })");
            expr.registerFunction('myfunc', myfunc);
            var result = await expr.evaluate();
            var expected = 10;
            expect(result).to.deep.equal(expected);
        });

        it('should be able to invoke a user-defined function passed as an argument', async () => {
            var expr = jsonata("$myfunc([1,2,3], $myfunc2)");
            expr.registerFunction('myfunc', myfunc);
            expr.registerFunction('myfunc2', (arr) => {
                return 2 * arr[1];
            });
            var result = await expr.evaluate();
            var expected = 8;
            expect(result).to.deep.equal(expected);
        });

        it('should be able to return a function from a user-defined function', async () => {
            var expr = jsonata(`
            (
              $startsWithHello := $startsWith("Hello");
              [$startsWithHello("Hello, Bob"), $startsWithHello("Goodbye, Bill")]
            )`);
            expr.registerFunction('startsWith', startsWith);
            var result = await expr.evaluate();
            var expected = [true, false];
            expect(result).to.deep.equal(expected);
        });
    });

    describe('User defined generator function', () => {
        var myAddFunc = function*(val) {
            yield val + 10;
        };

        var myArrayFunc = function *() {
            yield [1,2,3];
        };

        var myObjectFunc = function* () {
            yield {
                downloads: [
                    {
                        downloads: 1,
                        day: "2016-09-01",
                    },
                    {
                        downloads: 2,
                        day: "2016-09-02",
                    },
                    {
                        downloads: 3,
                        day: "2016-09-03",
                    },
                    {
                        downloads: 1453,
                        day: "2017-03-10",
                    },
                    {
                        downloads: 1194,
                        day: "2017-03-11",
                    },
                    {
                        downloads: 988,
                        day: "2017-03-12",
                    },
                ],
            };
        };

        it('should be able to invoke a generator function returning a simple value', async () => {
            var expr = jsonata("$myAddFunc(1)");
            expr.registerFunction('myAddFunc', myAddFunc);

            var result = await expr.evaluate();

            expect(result).to.equal(11);
        });

        it('should be able to invoke a generator function and map over its return array value', async () => {
            var expr = jsonata("$myArrayFunc().{\"foo\": \"bar\"}");
            expr.registerFunction('myArrayFunc', myArrayFunc);

            var result = await expr.evaluate();

            expect(result).to.deep.equal([
                {
                    "foo": "bar"
                },
                {
                    "foo": "bar"
                },
                {
                    "foo": "bar"
                }
            ]);
        });

        it('should be able to invoke a generator function and map over its return object value', async () => {
            var expr = jsonata("$myObjectFunc().downloads{ $substring(day, 0, 7): $sum(downloads) }");
            expr.registerFunction('myObjectFunc', myObjectFunc);

            var result = await expr.evaluate();

            expect(result).to.deep.equal({ '2016-09': 6, '2017-03': 3635 });
        });
    });

    describe('User defined higher-order generator functions', () => {
        var myfunc = function*(arr, fn) {
            const val = yield* fn(arr);
            return 2 * val;
        };

        // FIXME:
        it('a higher-order generator function will not work', async () => {
            var expr = jsonata("$myfunc([1,2,3], $sum)");
            expr.registerFunction('myfunc', myfunc);
            try {
                await expr.evaluate();
            } catch (e) {
                expect(e.message).to.equal("yield* (intermediate value)(intermediate value) is not iterable");
            }
        });
    });
});

describe("Tests that are specific to a Javascript runtime", () => {
    // Javascript specific
    describe('/ab/ ("ab")', function() {
        it("should return result object", async function() {
            var expr = jsonata('/ab/ ("ab")');
            var result = await expr.evaluate();
            var expected = { match: "ab", start: 0, end: 2, groups: [] };
            expect(JSON.stringify(result)).to.equal(JSON.stringify(expected));
        });
    });

    describe("/ab/ ()", function() {
        it("should return result object", async function() {
            var expr = jsonata("/ab/ ()");
            var result = await expr.evaluate();
            var expected = undefined;
            expect(JSON.stringify(result)).to.equal(JSON.stringify(expected));
        });
    });

    describe('/ab+/ ("ababbabbcc")', function() {
        it("should return result object", async function() {
            var expr = jsonata('/ab+/ ("ababbabbcc")');
            var result = await expr.evaluate();
            var expected = { match: "ab", start: 0, end: 2, groups: [] };
            expect(JSON.stringify(result)).to.equal(JSON.stringify(expected));
        });
    });

    describe('/a(b+)/ ("ababbabbcc")', function() {
        it("should return result object", async function() {
            var expr = jsonata('/a(b+)/ ("ababbabbcc")');
            var result = await expr.evaluate();
            var expected = { match: "ab", start: 0, end: 2, groups: ["b"] };
            expect(JSON.stringify(result)).to.equal(JSON.stringify(expected));
        });
    });

    describe('/a(b+)/ ("ababbabbcc").next()', function() {
        it("should return result object", async function() {
            var expr = jsonata('/a(b+)/ ("ababbabbcc").next()');
            var result = await expr.evaluate();
            var expected = { match: "abb", start: 2, end: 5, groups: ["bb"] };
            expect(JSON.stringify(result)).to.equal(JSON.stringify(expected));
        });
    });

    describe('/a(b+)/ ("ababbabbcc").next().next()', function() {
        it("should return result object", async function() {
            var expr = jsonata('/a(b+)/ ("ababbabbcc").next().next()');
            var result = await expr.evaluate();
            var expected = { match: "abb", start: 5, end: 8, groups: ["bb"] };
            expect(JSON.stringify(result)).to.equal(JSON.stringify(expected));
        });
    });

    describe('/a(b+)/ ("ababbabbcc").next().next().next()', function() {
        it("should return result object", async function() {
            var expr = jsonata('/a(b+)/ ("ababbabbcc").next().next().next()');
            var result = await expr.evaluate();
            var expected = undefined;
            expect(JSON.stringify(result)).to.equal(JSON.stringify(expected));
        });
    });

    describe('/a(b+)/i ("Ababbabbcc")', function() {
        it("should return result object", async function() {
            var expr = jsonata('/a(b+)/i ("Ababbabbcc")');
            var result = await expr.evaluate();
            var expected = { match: "Ab", start: 0, end: 2, groups: ["b"] };
            expect(JSON.stringify(result)).to.equal(JSON.stringify(expected));
        });
    });

    describe("empty regex", function() {
        it("should throw error", function() {
            expect(function() {
                var expr = jsonata("//");
                expr.evaluate();
            })
                .to.throw()
                .to.deep.contain({ position: 1, code: "S0301" });
        });
    });

    describe("empty regex", function() {
        it("should throw error", function() {
            expect(function() {
                var expr = jsonata("/");
                expr.evaluate();
            })
                .to.throw()
                .to.deep.contain({ position: 1, code: "S0302" });
        });
    });

    describe("empty regex: Escaped termination", function() {
        it("should throw error", function() {
            expect(function() {
                var expr = jsonata("/\\/");
                expr.evaluate();
            })
                .to.throw()
                .to.deep.contain({ position: 3, code: "S0302" });
        });
    });

    describe("empty regex: Escaped termination", function() {
        it("should throw error", function() {
            expect(function() {
                var expr = jsonata("/\\\\\\/");
                expr.evaluate();
            })
                .to.throw()
                .to.deep.contain({ position: 5, code: "S0302" });
        });
    });

    describe("template string: syntax error inside braces", function() {
        it("should throw error", function() {
            expect(function() {
                jsonata("«a {1 +} b»");
            })
                .to.throw()
                .to.deep.contain({ position: 8, code: "S0211", token: "}" });
        });
    });

    describe("template string: unclosed function call inside braces", function() {
        it("should throw error", function() {
            expect(function() {
                jsonata("«a {foo(} b»");
            })
                .to.throw()
                .to.deep.contain({ position: 9, code: "S0211", token: "}" });
        });
    });

    describe("template string: syntax error inside nested template", function() {
        it("should throw error", function() {
            expect(function() {
                jsonata("«a {«b {1 +}»} c»");
            })
                .to.throw()
                .to.deep.contain({ position: 12, code: "S0211", token: "}" });
        });
    });

    describe("template string: syntax error in second interpolation", function() {
        it("should throw error", function() {
            expect(function() {
                jsonata("«a {x} b {y:} c»");
            })
                .to.throw()
                .to.deep.contain({ position: 12, code: "S0202", token: ":" });
        });
    });

    describe("template string: unterminated, starting mid-expression", function() {
        it("should throw error", function() {
            expect(function() {
                jsonata("x & «abc");
            })
                .to.throw()
                .to.deep.contain({ position: 8, code: "S0107" });
        });
    });

    describe("template string: illegal escape", function() {
        it("should throw error", function() {
            expect(function() {
                jsonata("«a\\qb»");
            })
                .to.throw()
                .to.deep.contain({ position: 3, code: "S0103", token: "q" });
        });
    });

    describe("template string: number formatting matches &", function() {
        it("should return result object", async function() {
            var result = await jsonata("«{-0} {12345678901234567890}»").evaluate();
            var expected = await jsonata('"" & -0 & " " & 12345678901234567890').evaluate();
            expect(result).to.equal(expected);
            expect(result).to.equal("0 12345678901234567000");
        });
    });

    describe("template string with 1000 interpolations", function() {
        it("should return the same as the & chain", async function() {
            var template = "«";
            var chain = '""';
            for (var i = 0; i < 1000; i++) {
                template += "x{a}";
                chain += ' & "x" & a';
            }
            template += "»";
            var result = await jsonata(template).evaluate({a: 1});
            var expected = await jsonata(chain).evaluate({a: 1});
            expect(result).to.equal(expected);
            expect(result.length).to.equal(2000);
        });
    });

    describe("template string with 20000 interpolations", function() {
        it("should not grow the stack with the number of parts", async function() {
            var template = "<<" + "x{a}".repeat(20000) + ">>";
            var result = await jsonata(template).evaluate({a: 1});
            expect(result).to.equal("x1".repeat(20000));
        });
    });

    describe("template string: evaluation error reports the embedded expression, not an & operator", function() {
        it("should throw error", function() {
            return expect(jsonata("«{$inf}»").evaluate(undefined, {inf: Infinity}))
                .to.eventually.be.rejected.to.deep.contain({ position: 2, code: "D3001", token: "{" });
        });
    });

    describe("template string: evaluation error reports the embedded expression that failed", function() {
        it("should throw error", function() {
            return expect(jsonata("«{1} and {2} and {$inf}»").evaluate(undefined, {inf: Infinity}))
                .to.eventually.be.rejected.to.deep.contain({ position: 18, code: "D3001", token: "{" });
        });
    });

    describe("template string: unescaped } in the text", function() {
        it("should throw error", function() {
            expect(function() {
                jsonata("«{a}}»");
            })
                .to.throw()
                .to.deep.contain({ position: 5, code: "S0108", token: "}" });
        });
    });

    describe("Functions - $match", function() {
        describe('$match("test escape \\\\", /\\\\/)', function() {
            it("should find \\", async function() {
                var expr = jsonata('$match("test escape \\\\", /\\\\/)');
                var result = await expr.evaluate();
                var expected = { match: "\\", index: 12, groups: []};
                expect(result).to.deep.equal(expected);
            });
        });

        describe('$match("ababbabbcc",/ab/)', function() {
            it("should return result object", async function() {
                var expr = jsonata('$match("ababbabbcc",/ab/)');
                var result = await expr.evaluate();
                var expected = [
                    { match: "ab", index: 0, groups: [] },
                    {
                        match: "ab",
                        index: 2,
                        groups: []
                    },
                    { match: "ab", index: 5, groups: [] }
                ];
                expect(result).to.deep.equal(expected);
            });
        });

        describe('$match("ababbabbcc",/a(b+)/)', function() {
            it("should return result object", async function() {
                var expr = jsonata('$match("ababbabbcc",/a(b+)/)');
                var result = await expr.evaluate();
                var expected = [
                    { match: "ab", index: 0, groups: ["b"] },
                    {
                        match: "abb",
                        index: 2,
                        groups: ["bb"]
                    },
                    { match: "abb", index: 5, groups: ["bb"] }
                ];
                expect(result).to.deep.equal(expected);
            });
        });

        describe('$match("ababbabbcc",/a(b+)/, 1)', function() {
            it("should return result object", async function() {
                var expr = jsonata('$match("ababbabbcc",/a(b+)/, 1)');
                var result = await expr.evaluate();
                var expected = { match: "ab", index: 0, groups: ["b"] };
                expect(result).to.deep.equal(expected);
            });
        });

        describe('$match("ababbabbcc",/a(b+)/, 0)', function() {
            it("should return result object", async function() {
                var expr = jsonata('$match("ababbabbcc",/a(b+)/, 0)');
                var result = await expr.evaluate();
                var expected = undefined;
                expect(result).to.deep.equal(expected);
            });
        });

        describe("$match(nothing,/a(xb+)/)", function() {
            it("should return result object", async function() {
                var expr = jsonata("$match(nothing,/a(xb+)/)");
                var result = await expr.evaluate();
                var expected = undefined;
                expect(result).to.deep.equal(expected);
            });
        });

        describe('$match("ababbabbcc",/a(xb+)/)', function() {
            it("should return result object", async function() {
                var expr = jsonata('$match("ababbabbcc",/a(xb+)/)');
                var result = await expr.evaluate();
                var expected = undefined;
                expect(result).to.deep.equal(expected);
            });
        });

        describe('$match("a, b, c, d", /ab/, -3)', function() {
            it("should throw error", function() {
                var expr = jsonata('$match("a, b, c, d", /ab/, -3)');
                expect(
                    expr.evaluate()
                ).to.eventually.be.rejected.to.deep.contain({
                    position: 7,
                    code: "D3040",
                    token: "match",
                    index: 3,
                    value: -3,
                });
            });
        });

        describe('$match("a, b, c, d", /ab/, null)', function() {
            it("should throw error", function() {
                var expr = jsonata('$match("a, b, c, d", /ab/, null)');
                expect(
                    expr.evaluate()
                ).to.eventually.be.rejected.to.deep.contain({
                    position: 7,
                    code: "T0410",
                    token: "match",
                    index: 3,
                    value: null,
                });
            });
        });

        describe('$match("a, b, c, d", /ab/, "2")', function() {
            it("should throw error", function() {
                var expr = jsonata('$match("a, b, c, d", /ab/, "2")');
                expect(
                    expr.evaluate()
                ).to.eventually.be.rejected.to.deep.contain({
                    position: 7,
                    code: "T0410",
                    token: "match",
                    index: 3,
                    value: "2",
                });
            });
        });

        describe('$match("a, b, c, d", "ab")', function() {
            it("should throw error", function() {
                var expr = jsonata('$match("a, b, c, d", "ab")');
                expect(
                    expr.evaluate()
                ).to.eventually.be.rejected.to.deep.contain({
                    position: 7,
                    code: "T0410",
                    token: "match",
                    index: 2,
                    value: "ab",
                });
            });
        });

        describe('$match("a, b, c, d", true)', function() {
            it("should throw error", function() {
                var expr = jsonata('$match("a, b, c, d", true)');
                expect(
                    expr.evaluate()
                ).to.eventually.be.rejected.to.deep.contain({
                    position: 7,
                    code: "T0410",
                    token: "match",
                    index: 2,
                    value: true,
                });
            });
        });

        describe("$match(12345, 3)", function() {
            it("should throw error", function() {
                var expr = jsonata("$match(12345, 3)");
                expect(
                    expr.evaluate()
                ).to.eventually.be.rejected.to.deep.contain({
                    position: 7,
                    code: "T0410",
                    token: "match",
                    index: 1,
                    value: 12345,
                });
            });
        });

        describe("$match(12345)", function() {
            it("should throw error", function() {
                var expr = jsonata("$match(12345)");
                expect(
                    expr.evaluate()
                ).to.eventually.be.rejected.to.deep.contain({
                    position: 7,
                    code: "T0410",
                    token: "match",
                    index: 1,
                });
            });
        });
    });

    describe("Expressions that attempt to access the object prototype", function() {
        const data = {"foo": {"bar": "baz"}};
        it("should ignore __proto__", async function() {
            const expr = jsonata('foo.__proto__');
            const result = await expr.evaluate(data);
            expect(result).to.deep.equal(undefined);
        });

        it("should throw an error trying to invoke toString()", async function() {
            const expr = jsonata('foo.toString()');
            expect(
                expr.evaluate(data)
            ).to.eventually.be.rejected.to.deep.contain({
                position: 13,
                code: "T1006",
            });
        });
    });

    describe("Invoking a binding that isn't a function", function() {
        it("raises T1006 without changing the binding (#590)", async function() {
            var myVariable = { "foo": "bar" };
            await expect(
                jsonata("$myVariable()").evaluate({}, { myVariable: myVariable })
            ).to.eventually.be.rejected.to.deep.contain({ code: "T1006", token: "myVariable" });
            expect(myVariable).to.deep.equal({ "foo": "bar" });
        });
    });

    describe("Expressions that attempt to pollute the object prototype", function() {
        it("should ignore __proto__", async function() {
            const expr = jsonata('{} ~> | __proto__ | {"is_admin": true} |');
            const result = await expr.evaluate();
            expect(result).to.deep.equal({});
        });
        it("should throw an error with __lookupGetter__", async function() {
            const expr = jsonata('{} ~> | __lookupGetter__("__proto__")() | {"is_admin": true} |');
            expect(
                expr.evaluate()
            ).to.eventually.be.rejected.to.deep.contain({
                position: 25,
                code: "T1006",
            });
        });
        it("should ignore constructor", async function() {
            const expr = jsonata('{} ~> | constructor | {"is_admin": true} |');
            const result = await expr.evaluate();
            expect(result).to.deep.equal({});
        });
        it("should not allow code execution via $clone override and __proto__ pollution (issue #859)", async function() {
            // This PoC from issue #859 used an expression-level $clone override combined with
            // __proto__ pollution via the transform update clause to reach Function() and execute
            // arbitrary code.  The evaluation must not return any string starting with 'Your'.
            const code = "return 'Your Node.js version is ' + process.version ";
            const expression = `(
  $r := $clone({"a":0,"constructor":0});
  $clone := function($i){$i};
  $r ~> | $ | {"__proto__":/x/} |;
  $each($r, function($v,$k){
    $k="a" ? ($r ~> | $ | {},"constructor" |; 0)
           : $v(${JSON.stringify(code)})()
  })[1]
)`;
            const expr = jsonata(expression);
            // Should either return undefined/non-string or throw — but must NOT execute the code
            let result;
            try {
                result = await expr.evaluate({});
            } catch(e) {
                // throwing is also acceptable — the attack was blocked
                return;
            }
            expect(result).to.not.be.a('string');
        });
    });

    describe("Expressions that look up the properties that objects inherit, with the inherited option", function() {
        class Greeter {
            constructor(name) {
                this.name = name;
            }
            get loud() {
                return this.name.toUpperCase();
            }
            greet() {
                return 'hi ' + this.name;
            }
        }
        const data = {
            url: new URL('http://example.com/json/favicon.ico'),
            greeter: new Greeter('nick'),
            plain: {"constructor": 1}
        };
        const options = {inherited: true};

        it("should not look up inherited properties by default", async function() {
            const result = await jsonata('url.hostname').evaluate(data);
            expect(result).to.deep.equal(undefined);
        });

        it("should look up the properties of a URL", async function() {
            const result = await jsonata('[url.hostname, url.href, $lookup(url, "pathname")]', options).evaluate(data);
            expect(result).to.deep.equal(['example.com', 'http://example.com/json/favicon.ico', '/json/favicon.ico']);
        });

        it("should look up a getter and invoke a method of a class", async function() {
            const result = await jsonata('[greeter.loud, greeter.greet(), greeter.toString()]', options).evaluate(data);
            expect(result).to.deep.equal(['NICK', 'hi nick', '[object Object]']);
        });

        it("should look up inherited properties with a partially applied $lookup", async function() {
            const expr = jsonata('[$lookup(?, "hostname")(url), $map([url], $lookup(?, "pathname")), url ~> $lookup(?, "protocol")]', options);
            const result = await expr.evaluate(data);
            expect(result).to.deep.equal(['example.com', '/json/favicon.ico', 'http:']);
        });

        it("should only include an object's own properties when listing or serialising it", async function() {
            const result = await jsonata('[$keys(greeter), greeter.*, $string(greeter)]', options).evaluate(data);
            expect(result).to.deep.equal(['name', 'nick', '{"name":"nick"}']);
        });

        it("should pass on an error thrown by a getter", async function() {
            class Broken {
                get value() {
                    throw new RangeError('broken');
                }
            }
            await expect(
                jsonata('broken.value', options).evaluate({broken: new Broken()})
            ).to.eventually.be.rejectedWith(RangeError, 'broken');
        });

        it("should still look up an object's own properties that have blocked names", async function() {
            const result = await jsonata('plain.constructor', options).evaluate(data);
            expect(result).to.equal(1);
        });

        it("should not look up the prototype or constructor of an object", async function() {
            const expr = jsonata('[greeter.__proto__, greeter.constructor, greeter.prototype, url.constructor.constructor, ' +
                'greeter.__defineGetter__, greeter.__defineSetter__, greeter.__lookupGetter__, greeter.__lookupSetter__, ' +
                '$lookup(greeter, "con" & "structor")]', options);
            const result = await expr.evaluate(data);
            // each is undefined, so the array is empty
            expect(result).to.deep.equal([]);
        });

        it("should not be able to create a function from a string", async function() {
            const expr = jsonata(`(
                __lookupSetter__('__proto__')(constructor);
                __defineGetter__('l', constructor('return 42'));
                valueOf().l
            )`, options);
            await expect(
                expr.evaluate({})
            ).to.eventually.be.rejected.to.deep.contain({
                code: "T1006",
            });
        });

        it("should ignore __proto__ in a transform", async function() {
            const result = await jsonata('{} ~> | __proto__ | {"is_admin": true} |', options).evaluate();
            expect(result).to.deep.equal({});
            expect({}.is_admin).to.equal(undefined);
        });

        it("should throw an error trying to change an inherited function in a transform", async function() {
            const expr = jsonata('{} ~> | hasOwnProperty | {"x": 1} |', options);
            await expect(
                expr.evaluate()
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
            expect({}.hasOwnProperty.x).to.equal(undefined);
        });

        it("should throw an error trying to change an object returned by a getter in a transform", async function() {
            class Shared {}
            class Holder {
                get shared() {
                    return Shared.prototype;
                }
            }
            // the host provides an identity clone, so the transform works on the input itself, not a copy of it
            const expr = jsonata('holder ~> | shared | {"x": 1} |', options);
            expr.registerFunction('clone', (o) => o, '<x-:x>');
            await expect(
                expr.evaluate({holder: new Holder()})
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
            expect(new Shared().x).to.equal(undefined);
        });
    });

    describe("Transforms that match the prototype of the object being transformed", function() {
        it("should throw an error, rather than change the prototype", async function() {
            const expr = jsonata('{} ~> | $getPrototype() | {"is_admin": true} |');
            await expect(
                expr.evaluate({}, {getPrototype: () => Object.prototype})
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1010",
            });
            expect({}.is_admin).to.equal(undefined);
        });

        it("should throw an error when the prototype is also a property of the object", async function() {
            const prototype = {};
            const input = Object.create(prototype);
            input.parent = prototype;
            const expr = jsonata('$ ~> | parent | {"is_admin": true} |');
            expr.registerFunction('clone', (o) => o, '<x-:x>');
            await expect(
                expr.evaluate(input)
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1010",
            });
            expect(prototype.is_admin).to.equal(undefined);
        });
    });

    describe("Transforms that match values that aren't in the copy being transformed", function() {
        it("should throw an error, rather than change a built-in function", async function() {
            const expr = jsonata('{} ~> | $string | {"implementation": null} |');
            await expect(
                expr.evaluate()
            ).to.eventually.be.rejected.to.deep.contain({
                position: 7,
                code: "D1014",
            });
            expect(await jsonata('$string(1)').evaluate()).to.equal('1');
        });

        it("should throw an error, rather than change a lambda", async function() {
            const expr = jsonata('($f := function() { 1 }; {} ~> | $f | {"x": 1} |)');
            await expect(
                expr.evaluate()
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
        });

        it("should throw an error, rather than change a function provided by the host", async function() {
            const fn = () => 1;
            const expr = jsonata('{} ~> | $fn | {"x": 1} |');
            await expect(
                expr.evaluate({}, {fn})
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
            expect(fn.x).to.equal(undefined);
        });

        it("should throw an error, rather than change an object provided by the host", async function() {
            const settings = {limit: 10};
            const expr = jsonata('{} ~> | $settings | {"limit": 0} |');
            await expect(
                expr.evaluate({}, {settings})
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
            expect(settings.limit).to.equal(10);
        });

        it("should throw an error, rather than change the prototype of a class", async function() {
            class Shared {}
            const expr = jsonata('{} ~> | $getPrototype() | {"x": 1} |');
            await expect(
                expr.evaluate({}, {getPrototype: () => Shared.prototype})
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
            expect(new Shared().x).to.equal(undefined);
        });

        it("should throw an error, rather than change Object.prototype when the input has no prototype", async function() {
            const expr = jsonata('$ ~> | $getPrototype() | {"is_admin": true} |');
            expr.registerFunction('clone', (o) => o, '<x-:x>');
            await expect(
                expr.evaluate(Object.create(null), {getPrototype: () => Object.prototype})
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
            expect({}.is_admin).to.equal(undefined);
        });

        it("should throw an error, rather than change the input through $$", async function() {
            const input = {foo: {a: 1}};
            const expr = jsonata('$ ~> | $$.foo | {"x": 1} |');
            await expect(
                expr.evaluate(input)
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
            expect(input).to.deep.equal({foo: {a: 1}});
        });

        it("should not change anything if any of the matches aren't in the copy", async function() {
            const input = {a: {b: 1}};
            const settings = {limit: 10};
            // $clone is overridden, so the transform works on the input itself, rather than a copy of it
            const expr = jsonata('($clone := function($o) { $o }; $ ~> | [a, $settings] | {"changed": true} |)');
            await expect(
                expr.evaluate(input, {settings})
            ).to.eventually.be.rejected.to.deep.contain({
                code: "D1014",
            });
            expect(input).to.deep.equal({a: {b: 1}});
            expect(settings).to.deep.equal({limit: 10});
        });

        it("should not run any getters when checking the matches", async function() {
            let called = false;
            const input = {
                a: {b: 1},
                get lazy() {
                    called = true;
                    return {};
                }
            };
            // the host provides an identity clone, so the transform works on the input itself, not a copy of it
            const expr = jsonata('$ ~> | a | {"b": 2} |');
            expr.registerFunction('clone', (o) => o, '<x-:x>');
            await expr.evaluate(input);
            expect(called).to.equal(false);
            expect(input.a).to.deep.equal({b: 2});
        });

        it("should allow values in the copy that aren't objects to be matched", async function() {
            const result = await jsonata('{"a": "text"} ~> | a | {} |').evaluate();
            expect(result).to.deep.equal({a: 'text'});
        });
    });
});

describe("Tests of the memory that $pad uses", function() {
    this.timeout(10000);

    it("makes exactly the padding it needs from a pad string of several characters", async () => {
        const start = Date.now();
        const padded = await jsonata("$pad('', 10000000, 'ABCDEFGHIJKLMNO')").evaluate({});
        expect(padded.length).to.equal(10000000);
        expect(padded.slice(0, 3)).to.equal('ABC');
        expect(padded.slice(-3)).to.equal('HIJ');
        expect(Date.now() - start).to.be.below(1000);
    });
});

describe("Test that yield platform specific results", () => {
    // Platform specific
    describe("$sqrt(10) * $sqrt(10)", function() {
        it("should return result object", async function() {
            var expr = jsonata("$sqrt(10) * $sqrt(10)");
            var result = await expr.evaluate();
            var expected = 10;
            expect(result).to.be.closeTo(expected, 1e-13);
        });
    });
});

describe("Tests that $toMillis reads a timestamp without an offset in UTC, whatever the timezone of the host", () => {
    it("gives the same result in New York and in Kolkata", async () => {
        const timezone = process.env.TZ;
        try {
            for (const zone of ['America/New_York', 'Asia/Kolkata']) {
                process.env.TZ = zone;
                expect(await jsonata("$toMillis('2018-01-01T10:00:00')").evaluate({})).to.equal(Date.UTC(2018, 0, 1, 10));
            }
        } finally {
            if (timezone === undefined) {
                delete process.env.TZ;
            } else {
                process.env.TZ = timezone;
            }
        }
    });
});

describe("Formatting numbers >= 1e21", () => {
    // JavaScript numbers are IEEE-754 doubles, and Number.prototype.toString()
    // switches to exponent notation from 1e21. These tests check that
    // $formatNumber and $formatInteger still print every digit.
    // Other implementations may hold such numbers differently, so the
    // tests live here rather than in the shared test suite.
    describe("$formatInteger(12345678901234567000, '0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatInteger(12345678901234567000, '0')");
            var result = await expr.evaluate();
            expect(result).to.equal("12345678901234567000");
        });
    });
    describe("$formatInteger(1e21, '#,##0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatInteger(1e21, '#,##0')");
            var result = await expr.evaluate();
            expect(result).to.equal("1,000,000,000,000,000,000,000");
        });
    });
    describe("$formatInteger(-1e21, '0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatInteger(-1e21, '0')");
            var result = await expr.evaluate();
            expect(result).to.equal("-1000000000000000000000");
        });
    });
    describe("$formatInteger(123456789012345678901234, '0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatInteger(123456789012345678901234, '0')");
            var result = await expr.evaluate();
            expect(result).to.equal("123456789012345690000000");
        });
    });
    describe("$formatNumber(1e21, '#,##0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(1e21, '#,##0')");
            var result = await expr.evaluate();
            expect(result).to.equal("1,000,000,000,000,000,000,000");
        });
    });
    describe("$formatNumber(-1e21, '#,##0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(-1e21, '#,##0')");
            var result = await expr.evaluate();
            expect(result).to.equal("-1,000,000,000,000,000,000,000");
        });
    });
    describe("$formatNumber(1.5e21, '#,##0.00')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(1.5e21, '#,##0.00')");
            var result = await expr.evaluate();
            expect(result).to.equal("1,500,000,000,000,000,000,000.00");
        });
    });
    describe("$formatNumber(123456789012345678901234, '0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(123456789012345678901234, '0')");
            var result = await expr.evaluate();
            expect(result).to.equal("123456789012345690000000");
        });
    });
    describe("$formatNumber(1e19, '0%')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(1e19, '0%')");
            var result = await expr.evaluate();
            expect(result).to.equal("1000000000000000000000%");
        });
    });
    describe("$formatNumber(1e20, '#,##0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(1e20, '#,##0')");
            var result = await expr.evaluate();
            expect(result).to.equal("100,000,000,000,000,000,000");
        });
    });
});

describe("Formatting numbers beyond the precision of a double", () => {
    // XPath F&O 3.1 section 4.7.5 formats the decimal with the fewest digits that
    // converts back to the same double, and rounds that decimal. These tests check
    // that $formatNumber doesn't print digits from the binary value of the double,
    // or lose digits when rounding, and that scaling a mantissa can't overflow.
    // Other implementations may hold such numbers differently, so the
    // tests live here rather than in the shared test suite.
    describe("$formatNumber(1.1, '0.00000000000000000000')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(1.1, '0.00000000000000000000')");
            var result = await expr.evaluate();
            expect(result).to.equal("1.10000000000000000000");
        });
    });
    describe("$formatNumber(0.1 + 0.2, '0.##################')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(0.1 + 0.2, '0.##################')");
            var result = await expr.evaluate();
            expect(result).to.equal("0.30000000000000004");
        });
    });
    describe("$formatNumber(531135999999999.94, '0.00')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(531135999999999.94, '0.00')");
            var result = await expr.evaluate();
            expect(result).to.equal("531135999999999.94");
        });
    });
    describe("$formatNumber(9007199254740994, '0.00')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(9007199254740994, '0.00')");
            var result = await expr.evaluate();
            expect(result).to.equal("9007199254740994.00");
        });
    });
    describe("$formatNumber(12345678901234567000, '0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(12345678901234567000, '0')");
            var result = await expr.evaluate();
            expect(result).to.equal("12345678901234567000");
        });
    });
    describe("$formatNumber(123456789012345678901234, '0.000')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(123456789012345678901234, '0.000')");
            var result = await expr.evaluate();
            expect(result).to.equal("123456789012345690000000.000");
        });
    });
    describe("$formatNumber with more than 100 decimal places", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(1.5, '0.' & $join([1..101].('0'))) = '1.5' & $join([1..100].('0'))");
            var result = await expr.evaluate();
            expect(result).to.equal(true);
        });
    });
    describe("$formatNumber with 309 integer digits and an exponent", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(1, $pad('', 309, '0') & 'e0') = $pad('1', 309, '0') & 'e-308'");
            var result = await expr.evaluate();
            expect(result).to.equal(true);
        });
    });
});

describe("Tests of D1001, a number out of range, with an infinite number from JavaScript", () => {
    it("shows Infinity rather than its JSON, null", async () => {
        let error;
        try {
            await jsonata('$inf * 2').evaluate({}, {inf: Infinity});
        } catch (err) {
            error = err;
        }
        expect(error.message).to.equal('Number out of range: Infinity');
    });

    it("negating it gives the position of the minus", function() {
        return expect(jsonata('-$inf').evaluate({}, {inf: Infinity})).to.eventually.be.rejected.to.deep.contain({
            code: "D1001",
            position: 1,
            token: "-"
        });
    });
});

describe("Formatting NaN and infinity", () => {
    // JSON can't hold NaN or infinity, but a JavaScript caller can pass them in.
    // XPath F&O 3.1 section 4.7.5 formats NaN as the NaN property with no prefix
    // or suffix, and infinity as the infinity property between the prefix and suffix.
    describe("$formatNumber(NaN, '£#,##0.00')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber($v, '£#,##0.00')");
            var result = await expr.evaluate(undefined, {v: NaN});
            expect(result).to.equal("NaN");
        });
    });
    describe("$formatNumber(Infinity, '£#,##0.00')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber($v, '£#,##0.00')");
            var result = await expr.evaluate(undefined, {v: Infinity});
            expect(result).to.equal("£Infinity");
        });
    });
    describe("$formatNumber(-Infinity, '£#,##0.00')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber($v, '£#,##0.00')");
            var result = await expr.evaluate(undefined, {v: -Infinity});
            expect(result).to.equal("-£Infinity");
        });
    });
    describe("$formatNumber(-Infinity, '#,##0.00;(#,##0.00)')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber($v, '#,##0.00;(#,##0.00)')");
            var result = await expr.evaluate(undefined, {v: -Infinity});
            expect(result).to.equal("(Infinity)");
        });
    });
    describe("$formatNumber(Infinity, '0.0e0')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber($v, '0.0e0')");
            var result = await expr.evaluate(undefined, {v: Infinity});
            expect(result).to.equal("Infinity");
        });
    });
    describe("$formatNumber(1e308, '0%')", function() {
        it("should return result object", async function() {
            var expr = jsonata("$formatNumber(1e308, '0%')");
            var result = await expr.evaluate();
            expect(result).to.equal("Infinity%");
        });
    });
    describe("$formatNumber with the NaN and infinity properties set", function() {
        it("should return result object", async function() {
            var expr = jsonata("[$formatNumber($n, '0.00', $o), $formatNumber($i, '0.00', $o)]");
            var result = await expr.evaluate(undefined, {n: NaN, i: Infinity, o: {'NaN': 'not a number', 'infinity': '∞'}});
            expect(result).to.deep.equal(["not a number", "∞"]);
        });
    });
});

describe("The messages of D1001 and D1003", () => {
    it("gives the infinite number that is out of range", async () => {
        await expect(jsonata('1e308 * 10').evaluate({})).to.eventually.be.rejected.to.deep.contain({code: 'D1001', message: 'Number out of range: Infinity'});
        await expect(jsonata('-1e308 * 10').evaluate({})).to.eventually.be.rejected.to.deep.contain({code: 'D1001', message: 'Number out of range: -Infinity'});
    });

    it("names the operator that divides by zero", async () => {
        await expect(jsonata('1 / 0').evaluate({})).to.eventually.be.rejected.to.deep.contain({code: 'D1003', message: 'Cannot divide by zero: the right side of the "/" operator is 0'});
        await expect(jsonata('1 % 0').evaluate({})).to.eventually.be.rejected.to.deep.contain({code: 'D1003', message: 'Cannot divide by zero: the right side of the "%" operator is 0'});
    });
});

describe("Tests of UTF-8 in $base64encode and $base64decode", () => {
    const decode = s => jsonata('$base64decode($s)').evaluate({}, {s});

    it("replaces each invalid UTF-8 sequence with U+FFFD", async () => {
        expect(await decode('/w==')).to.equal('\uFFFD');
        expect(await decode('wg==')).to.equal('\uFFFD');
        expect(await decode('gA==')).to.equal('\uFFFD');
        expect(await decode('4ICA')).to.equal('\uFFFD\uFFFD\uFFFD');
        expect(await decode('7aCA')).to.equal('\uFFFD\uFFFD\uFFFD');
        expect(await decode('9JCAgA==')).to.equal('\uFFFD\uFFFD\uFFFD\uFFFD');
        expect(await decode('w6nC')).to.equal('é\uFFFD');
    });

    it("encodes an unpaired surrogate as U+FFFD", async () => {
        expect(await jsonata('$base64encode($s)').evaluate({}, {s: '\uD800'})).to.equal('77+9');
    });

    it("ignores characters outside the base 64 alphabet, and stops at padding", async () => {
        expect(await decode('aGVs bG8=')).to.equal('hello');
        expect(await decode('aGVsbG8')).to.equal('hello');
        expect(await decode('aGk=aGk')).to.equal('hi');
        expect(await decode('!!!')).to.equal('');
    });

    it("accepts the URL-safe alphabet", async () => {
        expect(await decode('Pz8_')).to.equal('???');
        expect(await decode('Pz8-')).to.equal('??>');
    });
});

describe("$base64encode and $base64decode without Node's Buffer, as in a browser", () => {
    const strings = ['', 'a', 'ab', 'abc', 'hello:world', 'é', 'Müller', '€', 'チーズ', '😀', '\uD800', 'a\uDC00b', 'Grüße, 世界 😀', '\uFEFFhi'];
    const encodings = ['/w==', 'wg==', 'gA==', '4ICA', '7aCA', '9JCAgA==', 'w6nC', 'aGVs bG8=', 'aGVsbG8', 'aGk=aGk', '!!!', 'aG!Vs',
        'Pz8_', 'Pz8-', 'éaGk', 'a', 'aG', 'aGV', '8J+Y', '8J+YgA'].concat(strings.map(s => Buffer.from(s).toString('base64')));
    const results = async () => {
        const encode = jsonata('$base64encode($s)');
        const decode = jsonata('$base64decode($s)');
        const out = [];
        for (const s of strings) {
            out.push(await encode.evaluate({}, {s}));
        }
        for (const s of encodings) {
            out.push(await decode.evaluate({}, {s}));
        }
        return out;
    };
    // hide the named globals while the function runs
    const without = async (names, fn) => {
        const saved = names.map(name => global[name]);
        names.forEach(name => {
            global[name] = undefined;
        });
        try {
            return await fn();
        } finally {
            names.forEach((name, index) => {
                global[name] = saved[index];
            });
        }
    };

    it("gives the same results with TextEncoder and TextDecoder", async () => {
        const expected = await results();
        expect(await without(['Buffer'], results)).to.deep.equal(expected);
    });

    it("and without them", async () => {
        const expected = await results();
        expect(await without(['Buffer', 'TextEncoder', 'TextDecoder'], results)).to.deep.equal(expected);
    });
});

describe("Sorting large arrays", function() {
    // a user-defined comparator is called about 1.7 million times for 100,000 items
    this.timeout(30000);

    // values in a scrambled but deterministic order
    var largeInput = {
        items: Array.from({ length: 100000 }, function(_, index) {
            return { id: index, v: (index * 7919) % 100000 };
        })
    };

    var isAscending = function(values) {
        return values.every(function(value, index) {
            return index === 0 || values[index - 1] <= value;
        });
    };

    describe("$sort() of 100,000 numbers", function() {
        it("should return the sorted array", async function() {
            var expr = jsonata("$sort(items.v)");
            var result = await expr.evaluate(largeInput);
            expect(result).to.have.lengthOf(100000);
            expect(isAscending(result)).to.equal(true);
        });
    });

    describe("$sort() of 100,000 objects with a comparator function", function() {
        it("should return the sorted array", async function() {
            var expr = jsonata("$sort(items, function($l, $r) { $l.v > $r.v }).v");
            var result = await expr.evaluate(largeInput);
            expect(result).to.have.lengthOf(100000);
            expect(isAscending(result)).to.equal(true);
        });
    });

    describe("order-by of 100,000 objects", function() {
        it("should return the sorted array", async function() {
            var expr = jsonata("items^(v).v");
            var result = await expr.evaluate(largeInput);
            expect(result).to.have.lengthOf(100000);
            expect(isAscending(result)).to.equal(true);
        });
    });
});

describe("Tests of the time that matching the arguments to a signature takes", function() {
    const args = Array(60).fill('1').join(', ');

    it("rejects many arguments for a signature of many + parameters at once", async function() {
        const expr = jsonata(`(function($a)<n+n+n+n+n+n+n+n+s:n>{1})(${args}, true)`);
        await expect(expr.evaluate()).to.be.rejected.and.eventually.deep.contain({code: "T0410", index: 61, value: true});
    });

    it("and for a signature of many ? parameters", async function() {
        const expr = jsonata(`(function($a)<${'n?'.repeat(40)}s:n>{1})(${args}, true)`);
        await expect(expr.evaluate()).to.be.rejected.and.eventually.deep.contain({code: "T0410"});
    });
});

describe("Tests that include infinite recursion", () => {
    describe("stack overflow - infinite recursive function - non-tail call", function() {
        it("should throw error", function() {
            const options = {
                'timeout': 1000,
                'stack': 300
            }
            const expr = jsonata("($inf := function($n){$n+$inf($n-1)};  $inf(5))", options);
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                token: "inf",
                position: 30,
                code: "D1011",
            });
        });
    });

    describe("stack overflow - infinite recursive function - tail call", function() {
        this.timeout(5000);
        it("should throw error", function() {
            const options = {
                'timeout': 1000,
                'stack': 500
            }
            const expr = jsonata("( $inf := function(){$inf()}; $inf())", options);
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                token: "inf",
                code: "D1012",
            });
        });
    });

    describe("stack overflow - infinite recursive function - tail call (no stack guardrail)", function() {
        this.timeout(5000);
        it("should throw error", function() {
            const options = {
                'timeout': 1000
            }
            const expr = jsonata("( $inf := function(){$inf()}; $inf())", options);
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                token: "inf",
                code: "D1012",
            });
        });
    });

    describe("guardrails on Ackermann function", function() {
        this.timeout(5000);
        const ackermann = (m, n) => `
        (
            $ack := function($m, $n) {
                $m = 0 ? $n + 1 :
                $n = 0 ? $ack($m - 1, 1) :
                $ack($m - 1, $ack($m, $n - 1))
            };

            $ack(${m}, ${n})
        )`;

        it("should complete for small parameters", async function() {
            const options = {
                'timeout': 1000,
                'stack': 500
            }
            const expr = jsonata(ackermann(3, 4), options);
            const result = await expr.evaluate();
            expect(result).to.equal(125);
        });

        it("larger inputs cause stack overflow", function() {
            const options = {
                'stack': 500
            }
            const expr = jsonata(ackermann(4, 4), options);
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                token: "ack",
                code: "D1011",
            });
        });
    });

    describe("guardrails on sequence length", function() {
        it("prevents large ranges", function() {
            const options = {
                'sequence': 1000
            }
            const expr = jsonata('[0..1001]', options);
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                code: "D2015",
                value: 1000
            });
        });

        it("prevents large intermediate sequences", function() {
            const options = {
                'sequence': 1000
            }
            const expr = jsonata('[0..100].([0..100]) ~> count()', options);
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                code: "D2015",
                value: 1000
            });
        });

        it("prevents appending large sequences", function() {
            const options = {
                'sequence': 1000
            }
            const expr = jsonata('$append([0..600], [0..600]) ~> $count()', options);
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                code: "D2015",
                value: 1000
            });
        });
    });

    describe("guardrails on stack depth for items evaluated in parallel", function() {
        const items = n => Array.from({length: n}, (_, i) => i);
        const recursion = "($inf := function($n){$n+$inf($n-1)}; $inf(5))";

        it("allows an array of more items than the stack limit", async function() {
            const expr = jsonata('[' + items(200).map(i => `$string(${i})`).join(', ') + ']', {stack: 50});
            const result = await expr.evaluate();
            expect(result).to.deep.equal(items(200).map(String));
        });

        it("allows a function defined outside the array to be called in each item", async function() {
            const expr = jsonata('($f := function($x) { $string($x) }; [' + items(200).map(i => `$f(${i})`).join(', ') + '])', {stack: 50});
            const result = await expr.evaluate();
            expect(result).to.deep.equal(items(200).map(String));
        });

        it("allows more groups than the stack limit", async function() {
            const expr = jsonata('${k: $sum(v)}', {stack: 50});
            const result = await expr.evaluate(items(200).map(i => ({k: 'k' + i, v: i})));
            expect(Object.keys(result)).to.have.lengthOf(200);
            expect(result.k199).to.equal(199);
        });

        it("still limits recursion in an item of an array", function() {
            const expr = jsonata('[1, ' + recursion + ']', {stack: 300});
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                token: "inf",
                code: "D1011"
            });
        });

        it("still limits recursion in a group", function() {
            const expr = jsonata('{"a": ' + recursion + '}', {stack: 300});
            return expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                token: "inf",
                code: "D1011"
            });
        });
    });

    describe("guardrails on sequence length while appending", function() {
        it("limits the values of a group", function() {
            const expr = jsonata('a{"x": $}', {sequence: 3});
            return expect(expr.evaluate({a: [1, 2, 3, 4, 5]})).to.eventually.be.rejected.to.deep.contain({
                code: "D2015",
                value: 3
            });
        });

        it("limits the values of a variable in a group", function() {
            const expr = jsonata('$.a@$a{"x": $a}', {sequence: 3});
            return expect(expr.evaluate([{a: [1]}, {a: [2]}, {a: [3]}, {a: [4]}])).to.eventually.be.rejected.to.deep.contain({
                code: "D2015",
                value: 3
            });
        });

        it("limits the values of a wildcard", function() {
            const expr = jsonata('*', {sequence: 4});
            return expect(expr.evaluate({a: [1, 2], b: [3, 4], c: [5]})).to.eventually.be.rejected.to.deep.contain({
                code: "D2015",
                value: 4
            });
        });
    });
});

describe("Tests that append the values of a group", () => {
    it("leaves out an undefined item of a JavaScript array", async function() {
        const result = await jsonata('a{"x": $count($)}').evaluate({a: [1, undefined, 2, undefined, 3]});
        expect(result).to.deep.equal({x: 3});
    });

    it("leaves out an undefined value of a variable", async function() {
        const result = await jsonata('a@$a{"x": $count($a)}').evaluate({a: [1, undefined, 2, undefined, 3]});
        expect(result).to.deep.equal({x: 3});
    });

    it("doesn't change an array of the input", async function() {
        const input = {a: [[1, 2], [3], [4]]};
        const result = await jsonata('a{"x": $}').evaluate(input);
        expect(result).to.deep.equal({x: [1, 2, 3, 4]});
        expect(input).to.deep.equal({a: [[1, 2], [3], [4]]});
    });

    it("doesn't change an array of the input bound to a variable", async function() {
        const input = {a: [[1, 2], [3], [4]]};
        const result = await jsonata('a@$a{"x": $a}').evaluate(input);
        expect(result).to.deep.equal({x: [1, 2, 3, 4]});
        expect(input).to.deep.equal({a: [[1, 2], [3], [4]]});
    });
});

describe("Tests that the descendant operator is consistent with the single wildcard for functions", () => {
    // the single wildcard (*) does not return function values; the descendant operator (**) does the same
    it("should not include a lambda in the descendants", async function() {
        const result = await jsonata('($f := function(){1}; [[$f].**])').evaluate();
        expect(result).to.deep.equal([]);
    });
    it("should not include a built-in function in the descendants", async function() {
        const result = await jsonata('[[$sum].**]').evaluate();
        expect(result).to.deep.equal([]);
    });
    it("should still descend into the other values of an object that holds a function", async function() {
        // obj holds a function alongside data: the function is skipped, but the data is still returned
        const data = {obj: {a: {b: "x"}, fn: () => 1}};
        expect(await jsonata('$count(obj.**)').evaluate(data)).to.equal(3);
        expect(await jsonata('[obj.**[$type($) = "function"]]').evaluate(data)).to.deep.equal([]);
    });
});

describe("Tests that $spread is consistent with the wildcards for functions", () => {
    it("should return a built-in function unchanged", async function() {
        expect(await jsonata('$count($spread([$string]))').evaluate()).to.equal(1);
        expect(await jsonata('$type($spread([$string])[0])').evaluate()).to.equal('function');
        expect(await jsonata('$type($string ~> $spread())').evaluate()).to.equal('function');
        expect(await jsonata('$spread([$string]).implementation').evaluate()).to.equal(undefined);
    });
    it("should return a registered function unchanged, so that it can't be called without its signature", async function() {
        const calls = [];
        const expr = jsonata('($i := $spread([$hostfn]).implementation; $i({"k": 1}))');
        expr.registerFunction('hostfn', function(s) { calls.push(typeof s); return 'host:' + typeof s; }, '<s:s>');
        await expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({ code: "T1006" });
        expect(calls).to.deep.equal([]);
    });
    it("should still spread the other values of an array that holds a function", async function() {
        expect(await jsonata('$count($spread([$string, {"a": 1, "b": 2}]))').evaluate()).to.equal(3);
    });
});

describe("Tests of $spread with an array from JavaScript", () => {
    it("leaves out an undefined item, as the array constructor does", async function() {
        const result = await jsonata('$spread(a)').evaluate({a: [undefined, {b: 1}]});
        expect(result).to.deep.equal({b: 1});
    });
});

describe("Tests that $each and $sift only read an object's own properties", () => {
    // $each and $sift list the keys once, then read each value while the callbacks run.  A callback can
    // delete a key, so the value must be read as an own property, not looked up along the prototype chain.
    it("$each should skip a key that a callback deletes, rather than read an inherited property", async function() {
        // the object has an own 'secret' that shadows an inherited one; a host function deletes the own
        // property while $each is iterating, which does not depend on how $clone is bound
        const input = Object.assign(Object.create({secret: "inherited"}), {first: 1, secret: "own"});
        const expr = jsonata('$each($, function($v, $k){ $k = "first" ? ($drop(); $v) : $v })');
        expr.registerFunction('drop', () => { delete input.secret; return true; }, '<:b>');
        const result = await expr.evaluate(input);
        // 'secret' is no longer an own property when $each reaches it, so it is skipped and the only
        // result is the value from 'first' (a single-element sequence is returned as the value itself)
        expect(result).to.equal(1);
    });
    it("$sift should skip a key that a callback deletes, rather than read an inherited property", async function() {
        const input = Object.assign(Object.create({secret: "inherited"}), {first: 1, secret: "own"});
        const expr = jsonata('$sift($, function($v, $k){ $k = "first" ? $drop() : true })');
        expr.registerFunction('drop', () => { delete input.secret; return true; }, '<:b>');
        const result = await expr.evaluate(input);
        // only 'first' is kept; 'secret' is skipped rather than kept with its inherited value
        expect(result).to.deep.equal({first: 1});
    });
});

describe("Built-in functions with NaN from JavaScript", () => {
    const bindings = {nan: NaN};

    it("$boolean converts NaN to false", async () => {
        expect(await jsonata('$boolean($nan)').evaluate(undefined, bindings)).to.equal(false);
    });
    it("$string writes NaN as null in an array", async () => {
        expect(await jsonata('$string([$nan])').evaluate(undefined, bindings)).to.equal('[null]');
    });
    it("$string writes NaN as null in an object", async () => {
        expect(await jsonata('$string({"a": $nan})').evaluate(undefined, bindings)).to.equal('{"a":null}');
    });
    it("$sort rejects an array containing NaN", function() {
        return expect(jsonata('$sort([3, $nan, 1])').evaluate(undefined, bindings))
            .to.eventually.be.rejected.to.deep.contain({code: "D3070", token: "sort"});
    });
});

describe("Tests of an infinite number from JavaScript, which an expression can't make", () => {
    const bindings = {inf: Infinity};
    const rejects = (expr, error) => expect(jsonata(expr).evaluate(undefined, bindings)).to.eventually.be.rejected.to.deep.contain(error);

    it("#765: and identifies left boolean conversion errors", function() {
        return rejects('$inf and true', {code: "D1001", token: "and", position: 8});
    });
    it("#765: and identifies right boolean conversion errors", function() {
        return rejects('true and $inf', {code: "D1001", token: "and", position: 8});
    });
    it("#765: or identifies left boolean conversion errors", function() {
        return rejects('$inf or false', {code: "D1001", token: "or", position: 7});
    });
    it("#765: or identifies right boolean conversion errors", function() {
        return rejects('false or $inf', {code: "D1001", token: "or", position: 8});
    });
    it("can't be converted to a string", function() {
        return rejects('$string($inf)', {code: "D3001"});
    });
    it("is out of range in $sum", function() {
        return rejects('$sum([1, $inf])', {code: "D1001", token: "sum"});
    });
    it("is out of range in $average", function() {
        return rejects('$average([1, $inf])', {code: "D1001", token: "average"});
    });
    it("is out of range in $sort", function() {
        return rejects('$sort([3, $inf, 1])', {code: "D1001", token: "sort"});
    });
    it("$sort reports infinity even after a string", function() {
        return rejects('$sort(["a", $inf])', {code: "D1001", token: "sort"});
    });
});

describe("Tests that interpreter internals are not reachable from an expression", () => {
    // the transform operator copies the update value's own properties onto the matched copy; a function
    // (lambda or built-in) is rejected so that its internal fields cannot be copied out and read
    it("a transform rejects a lambda as the update value", async function() {
        await expect(
            jsonata('($f := function(){1}; {} ~> | $ | $f, "_jsonata_lambda" |)').evaluate({})
        ).to.eventually.be.rejected.to.deep.contain({ code: "T2011" });
    });
    it("a transform rejects a built-in function as the update value", async function() {
        await expect(
            jsonata('{} ~> | $ | $lookup, "_jsonata_function" |').evaluate({})
        ).to.eventually.be.rejected.to.deep.contain({ code: "T2011" });
    });
});

describe("Tests that a transform cannot reparent an object through a __proto__ key", () => {
    it("sets __proto__ as an own data property without changing the prototype", async function() {
        const result = await jsonata('{} ~> | $ | {"__proto__": {"injected": true}} |').evaluate({});
        expect(Object.getPrototypeOf(result)).to.equal(Object.prototype);
        expect(Object.prototype.hasOwnProperty.call(result, '__proto__')).to.equal(true);
        expect(({}).injected).to.equal(undefined);
    });
});

describe("Tests invalid object creation", () => {
    it("prevents creating an object mimicking a lambda", () => {
        const expr = jsonata('($lambda = {"_jsonata_lambda": true}; $lambda())');
        expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                code: "D1013",
            });
    })
    it("prevents creating an object mimicking a function", () => {
        const expr = jsonata('($fn = {"_jsonata_function": true}; $fn())');
        expect(expr.evaluate()).to.eventually.be.rejected.to.deep.contain({
                code: "D1013",
            });
    })
})

describe("Tests that use internal frame push callbacks", () => {
    describe("frame push callback bound to expression", function()  {
        it("calls callback when new frame created", function(done) {
            var expr = jsonata("( )");
            // gets called twice
            let count = 0;
            expr.assign(Symbol.for('jsonata.__createFrame_push'), function(parentEnv, newEnv) {
                expect(parentEnv).to.not.equal(newEnv);
                expect(parentEnv).to.include.keys(['lookup', 'bind']);
                expect(newEnv).to.include.keys(['lookup', 'bind']);
                count++;
                if (count == 2) done();
            });
            expr.evaluate();
        });
    });
});

describe("Tests that use internal evaluate callbacks", () => {
    it("calls the entry and exit callbacks for each expression evaluated, including in lambdas", async () => {
        var expr = jsonata("$map([1, 2], function($x) { $x + 1 })");
        var entered = [];
        var exited = 0;
        expr.assign(Symbol.for('jsonata.__evaluate_entry'), function(ast) {
            entered.push(ast.type);
        });
        expr.assign(Symbol.for('jsonata.__evaluate_exit'), function() {
            exited++;
        });
        expect(await expr.evaluate()).to.deep.equal([2, 3]);
        expect(entered.filter(type => type === 'binary')).to.have.lengthOf(2);
        expect(exited).to.equal(entered.length);
        var count = entered.length;
        await expr.evaluate();
        expect(entered).to.have.lengthOf(2 * count);
        expect(exited).to.equal(2 * count);
    });

    it("uses callbacks assigned after an evaluation in the next one", async () => {
        var expr = jsonata("1 + 2");
        var entered = 0;
        expect(await expr.evaluate()).to.equal(3);
        expr.assign(Symbol.for('jsonata.__evaluate_entry'), function() {
            entered++;
        });
        expect(await expr.evaluate()).to.equal(3);
        expect(entered).to.equal(3);
    });
});

describe("Concurrency tests", () => {
    it("invokes a single compiled expression multiple times concurrently", async () => {
        const expression = `
        {
            "id": $$.id,
            "delayed": $slow($$.id)
        }`;


        const compiled = jsonata(expression);

        // Async user function — long-running on purpose.
        compiled.registerFunction(
            "slow",
            async (id) => {
                await new Promise((resolve) => setTimeout(resolve, 20));
                return `done:${id}`;
            },
            "<s:s>",
        );

        const inputs = [
            { id: "a" },
            { id: "b" },
            { id: "c" },
        ];

        const results = await Promise.all(
            inputs.map((input) => compiled.evaluate(input)),
        );

        expect(results).to.deep.equal([
            {"id": "a", "delayed": "done:a"}, 
            {"id": "b", "delayed": "done:b"}, 
            {"id": "c", "delayed": "done:c"}
        ])
    })
})

describe("Tests that ?? and ?: evaluate their left side once", () => {
    it("calls a function on the left of ?? once", async () => {
        let calls = 0;
        const result = await jsonata('$c() ?? "default"').evaluate({}, {c: () => { calls++; return "value"; }});
        expect(result).to.equal("value");
        expect(calls).to.equal(1);
    });

    it("calls a function on the left of ?: once", async () => {
        let calls = 0;
        const result = await jsonata('$c() ?: "default"').evaluate({}, {c: () => { calls++; return "value"; }});
        expect(result).to.equal("value");
        expect(calls).to.equal(1);
    });

    it("returns the value that ?: tested", async () => {
        const values = [1, 0];
        const result = await jsonata('$next() ?: "none"').evaluate({}, {next: () => values.shift()});
        expect(result).to.equal(1);
    });

    it("evaluates the right of ?? only when the left is undefined", async () => {
        let calls = 0;
        const bindings = {d: () => { calls++; return "default"; }};
        expect(await jsonata('"value" ?? $d()').evaluate({}, bindings)).to.equal("value");
        expect(calls).to.equal(0);
        expect(await jsonata('nothing ?? $d()').evaluate({}, bindings)).to.equal("default");
        expect(calls).to.equal(1);
    });
});

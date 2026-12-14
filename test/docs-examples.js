"use strict";

// Evaluates every example in the documentation (docs/*.md) and compares the result with the one that the page gives

var fs = require('fs');
var path = require('path');
var chai = require("chai");
var expect = chai.expect;
var jsonata = require('../src/jsonata');

var docDir = path.join(__dirname, '../docs');

var unescape = function(s) {
    return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, ' ').replace(/&#92;/g, '\\').replace(/&amp;/g, '&');
};

// the JSON documents that a page shows, in fenced blocks or in blocks indented by four spaces, with their positions
function dataBlocks(text) {
    var blocks = [];
    var patterns = [
        {re: /^```(?:json)?\n([\s\S]*?)^```/gm, body: function(m) { return m[1]; }},
        {re: /(?:^|\n\n)((?: {4}.*(?:\n|$))+)/g, body: function(m) { return m[1].replace(/^ {4}/gm, ''); }}
    ];
    patterns.forEach(function(p) {
        var m;
        while ((m = p.re.exec(text)) !== null) {
            try {
                var value = JSON.parse(p.body(m));
                if (value !== null && typeof value === 'object') {
                    blocks.push({index: m.index, value: value});
                }
            } catch (e) {
                // not a JSON document
            }
        }
    });
    return blocks.sort(function(a, b) { return a.index - b.index; });
}

var simpleBlocks = dataBlocks(fs.readFileSync(path.join(docDir, 'simple.md'), 'utf8'));
var samples = {
    address: simpleBlocks[0].value,
    invoice: simpleBlocks.find(function(b) { return b.value.Account; }).value,
    shop: fs.existsSync(path.join(docDir, 'cookbook.md')) ? dataBlocks(fs.readFileSync(path.join(docDir, 'cookbook.md'), 'utf8'))[0].value : undefined
};

// The input of an example is the Invoice sample if it refers to Account, and the shop sample in the cookbook.
// Otherwise it is the nearest JSON document above it that the page introduces as a document, as Simple Queries does,
// or else the Address sample.
function examples(page) {
    var text = fs.readFileSync(path.join(docDir, page), 'utf8');
    var lineOf = function(index) { return text.slice(0, index).split('\n').length; };
    var documents = dataBlocks(text).filter(function(b) {
        var before = text.slice(Math.max(0, b.index - 200), b.index).split('\n').filter(function(l) { return l.trim(); });
        return /document/i.test(before[before.length - 1] || '');
    });
    var inputFor = function(index, expr) {
        if (/\bAccount\b/.test(expr)) {
            return samples.invoice;
        }
        if (/^cookbook/.test(page)) {
            return samples.shop;
        }
        var above = documents.filter(function(b) { return b.index < index && b.value !== samples.invoice; }).pop();
        return above ? above.value : samples.address;
    };
    var found = [];
    var add = function(index, expr, doc) {
        found.push({line: lineOf(index), expr: expr.trim(), doc: doc.trim(), input: inputFor(index, expr)});
    };
    var m;
    var divs = /<div class="jsonata-ex">\s*<div>([\s\S]*?)<\/div>\s*<div>([\s\S]*?)<\/div>/g;
    while ((m = divs.exec(text)) !== null) {
        add(m.index, unescape(m[1]), unescape(m[2]));
    }
    var items = /^[ \t]*-[ \t]+(?:``(.+?)``|`([^`\n]+)`)[ \t]*=>[ \t]*(.*)$/gm;
    while ((m = items.exec(text)) !== null) {
        add(m.index, m[1] !== undefined ? m[1] : m[2], m[3]);
    }
    return found.sort(function(a, b) { return a.line - b.line; });
}

// what the page says the result is: a JSON value, undefined, an error (with its code and message, if given), an
// expression in backticks that gives the value, or prose that can't be checked
function expected(doc) {
    var tick = /^``?([^`]*?)``?(.*)$/.exec(doc);
    var value = tick ? tick[1] : doc;
    if (/^\(?undefined\)?$/i.test(value) || /^nothing\b/i.test(value) || value === '') {
        return {kind: 'undefined'};
    }
    if (!tick && /^error\b/i.test(doc)) {
        var code = /errors#([a-z]\d{4})/i.exec(doc);
        var message = /with the message `([^`]*)`/.exec(doc);
        return {kind: 'error', code: code && code[1].toUpperCase(), message: message && message[1]};
    }
    try {
        return {kind: 'value', value: JSON.parse(value)};
    } catch (e) {
        return tick ? {kind: 'expression', text: value} : {kind: 'prose'};
    }
}

var nondeterministic = function(expr) { return /\$(now|millis|random|shuffle)\s*\(/.test(expr); };

// the keys of an object are sorted, since their order isn't defined; the items of an array keep their order
var canon = function(v) {
    if (Array.isArray(v)) {
        return v.map(canon);
    }
    if (v && typeof v === 'object') {
        return Object.keys(v).sort().reduce(function(o, k) { o[k] = canon(v[k]); return o; }, {});
    }
    return v;
};
var plain = function(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v, function(k, x) { return typeof x === 'function' ? '<function>' : x; }));
};
// numbers that differ only in the digits that the page leaves out, as in 3.14159 for $power(2, 0.5)
var close = function(a, b) {
    if (typeof a === 'number' && typeof b === 'number') {
        return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)) || String(a).startsWith(String(b));
    }
    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every(function(x, i) { return close(x, b[i]); });
    }
    if (a && b && typeof a === 'object' && typeof b === 'object') {
        return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(function(k) { return close(a[k], b[k]); });
    }
    return JSON.stringify(a) === JSON.stringify(b);
};

// checks one example: returns undefined if it is right, or what is wrong
async function check(ex, want) {
    var got;
    try {
        got = {value: plain(await jsonata(ex.expr).evaluate(ex.input))};
    } catch (e) {
        got = {error: e};
    }
    var show = function(g) {
        return g.error ? 'error ' + g.error.code + ': ' + g.error.message : g.value === undefined ? 'undefined' : JSON.stringify(g.value);
    };
    if (want.kind === 'expression') {
        want = {kind: 'value', value: plain(await jsonata(want.text).evaluate())};
    }
    if (want.kind === 'error') {
        if (!got.error) {
            return 'expected an error, got ' + show(got);
        }
        if (want.code && got.error.code !== want.code) {
            return 'expected ' + want.code + ', got ' + show(got);
        }
        if (want.message && got.error.message !== want.message) {
            return 'expected the message "' + want.message + '", got ' + show(got);
        }
        return undefined;
    }
    if (got.error || (want.kind === 'undefined') !== (got.value === undefined)) {
        return 'expected ' + ex.doc + ', got ' + show(got);
    }
    if (want.kind === 'value' && !close(canon(got.value), canon(want.value))) {
        return 'expected ' + JSON.stringify(want.value) + ', got ' + show(got);
    }
    return undefined;
}

describe('Examples in the documentation', function() {
    fs.readdirSync(docDir).filter(function(f) { return f.endsWith('.md'); }).sort().forEach(function(page) {
        var found = examples(page);
        if (found.length === 0) {
            return;
        }
        describe(page, function() {
            found.forEach(function(ex) {
                var title = 'line ' + ex.line + ': ' + ex.expr.replace(/\s+/g, ' ');
                var want = expected(ex.doc);
                if (want.kind === 'prose' || nondeterministic(ex.expr)) {
                    it.skip(title);
                } else {
                    it(title, async function() {
                        expect(await check(ex, want)).to.equal(undefined);
                    });
                }
            });
        });
    });
});

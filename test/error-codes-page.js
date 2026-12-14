"use strict";

var fs = require('fs');
var path = require('path');
var chai = require("chai");
var expect = chai.expect;

describe('Error codes page (docs/errors.md)', function() {
    var source = fs.readFileSync(path.join(__dirname, '../src/jsonata.js'), 'utf8');
    var table = /var errorCodes = \{([\s\S]*?)\n {4}\};/.exec(source)[1];
    var messages = {};
    var entry = /"([A-Z]\d{4})":\s*("(?:[^"\\]|\\.)*")/g;
    var match;
    while ((match = entry.exec(table)) !== null) {
        messages[match[1]] = JSON.parse(match[2]).replace(/\{\{\{(\w+)\}\}\}/g, '{{$1}}');
    }

    var page = fs.readFileSync(path.join(__dirname, '../docs/errors.md'), 'utf8');
    var documented = {};
    var section = /^### ([A-Z]\d{4})\n\n(`+) ?(.*?) ?\2$/gm;
    while ((match = section.exec(page)) !== null) {
        documented[match[1]] = match[3];
    }

    it('has a section for every error code, and no others', function() {
        expect(Object.keys(documented).sort()).to.deep.equal(Object.keys(messages).sort());
    });

    it('quotes the message of each error code', function() {
        Object.keys(messages).forEach(function(code) {
            expect(documented[code], code).to.equal(messages[code]);
        });
    });
});

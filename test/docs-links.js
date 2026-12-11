"use strict";

// Checks that every link from one documentation page to another (docs/*.md) goes to a page and a heading that exist

var fs = require('fs');
var path = require('path');
var chai = require("chai");
var expect = chai.expect;

var docDir = path.join(__dirname, '../docs');

// the anchor that Docusaurus gives a heading: lower case, without punctuation, with spaces as hyphens
var specials = /[\0-\x1F!-,./:-@[-^`{-\xA9\xAB-\xB4\xB6-\xB9\xBB-\xBF\xD7\xF7]/g;
var slug = function(heading) { return heading.toLowerCase().replace(specials, '').replace(/ /g, '-'); };

var pages = {};
fs.readdirSync(docDir).filter(function(f) { return f.endsWith('.md'); }).forEach(function(file) {
    var text = fs.readFileSync(path.join(docDir, file), 'utf8');
    var id = (/^id:\s*(\S+)/m.exec(text) || [])[1] || file.replace(/\.md$/, '');
    var body = text.replace(/```[\s\S]*?```/g, '');
    var anchors = new Set();
    var seen = {};
    var m;
    var headings = /^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$/gm;
    while ((m = headings.exec(body)) !== null) {
        var anchor = slug(m[1]);
        if (seen[anchor] !== undefined) {
            seen[anchor]++;
            anchor = anchor + '-' + seen[anchor];
        } else {
            seen[anchor] = 0;
        }
        anchors.add(anchor);
    }
    var named = /<a\s+(?:name|id)="([^"]+)"/g;
    while ((m = named.exec(body)) !== null) {
        anchors.add(m[1]);
    }
    pages[id] = {file: file, body: body, anchors: anchors};
});

describe('Links between the documentation pages', function() {
    Object.keys(pages).sort().forEach(function(id) {
        var page = pages[id];
        it(page.file, function() {
            var broken = [];
            page.body.split('\n').forEach(function(line, i) {
                var links = /\]\(([^)\s]+)\)/g;
                var m;
                while ((m = links.exec(line)) !== null) {
                    var href = m[1];
                    if (/^(https?:|mailto:)/.test(href) || /\.(png|svg|jpg|gif)$/.test(href)) {
                        continue;
                    }
                    var parts = href.split('#');
                    var target = parts[0] ? pages[parts[0].replace(/\.md$/, '').replace(/^\.\//, '')] : page;
                    if (!target) {
                        broken.push('line ' + (i + 1) + ': ' + href + ' (no such page)');
                    } else if (parts.length > 1 && !target.anchors.has(parts[1])) {
                        broken.push('line ' + (i + 1) + ': ' + href + ' (no such heading)');
                    }
                }
            });
            expect(broken).to.deep.equal([]);
        });
    });
});

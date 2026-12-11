---
id: contributing
title: Contributing to JSONata
sidebar_label: Community and Contributing
---

## General questions

### StackOverflow

A good place to start is to ask a question on StackOverflow, or to look at previous questions [tagged with `jsonata`](https://stackoverflow.com/questions/tagged/jsonata).

### Slack

There is a community of users in the [JSONata Slack workspace](http://jsonata.slack.com) who can help with queries. You can request an invite by going to the [JSONata exerciser](http://try.jsonata.org/) and clicking the Slack icon in the top-right.

## Bugs reporting

For bugs, suspected bugs and any other odd behaviour, please [open a GitHub issue](https://github.com/jsonata-js/jsonata/issues/new). Preferably include a link to the [JSONata exerciser](http://try.jsonata.org/) which includes your source data and expression. This can be done using the "Share" function in the top-right.

## Enhancement requests

For any enhancement request, please [open a GitHub issue](https://github.com/jsonata-js/jsonata/issues/new).

## Cloning and building

To contribute changes to the JSONata code (or documentation), [fork the `jsonata` repository](https://help.github.com/en/articles/fork-a-repo), [clone the fork](https://help.github.com/en/articles/cloning-a-repository) and make your changes. You can then contribute back to the main project by opening a pull request, ensuring you have maintained the 100% code coverage that `npm test` checks.

## JSONata conformance test suite

The conformance test suite, in the `test/test-suite` folder, is a language-neutral set of test cases written as JSON files, so that other implementations of JSONata can run them too.  [TESTSUITE.md](https://github.com/jsonata-js/jsonata/blob/master/test/test-suite/TESTSUITE.md) describes their format.

The tests use the `mocha` framework and can be executed by running `npm t` or `npm run test` which also runs `eslint` linting to check the code meets the formatting requirements of the project.

## Documentation

Documentation, such as this page, is part of the main `jsonata` GitHub project, in the `docs` folder. It is written in Markdown, and updates (improvements, fixes, etc.) are welcome via pull requests.

`npm test` checks the documentation too. Every example is evaluated, and its result is compared with the one that the page gives (`test/docs-examples.js`), and every link from one page to another must go to a page and a heading that exist (`test/docs-links.js`). So write an example as `` - `expression` => `result` ``, or in a `jsonata-ex` block, with the result as JSON, as `undefined`, or as an error with a link to its code. An example that refers to `Account` uses the [Invoice sample](simple#invoice-sample), and the others use the [sample document](simple#navigating-json-objects) at the start of Simple Queries.

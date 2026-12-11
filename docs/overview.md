---
id: overview
title: JSONata Documentation
sidebar_label: Overview
---

## Introduction

JSONata is a lightweight query and transformation language for JSON data. Inspired by the 'location path' semantics of XPath 3.1, it allows sophisticated queries to be expressed in a compact and intuitive notation.  A rich complement of built-in operators and functions is provided for manipulating and combining extracted data, and the results of queries can be formatted into any JSON output structure using familiar JSON object and array syntax. Coupled with the facility to create [user-defined functions](programming#defining-a-function), advanced expressions can be built to tackle any JSON query and transformation task.

<p><iframe width="400" height="300" src="https://www.youtube.com/embed/ZBaK40rtIBM" frameborder="0" allowfullscreen></iframe></p>

## Get JSONata

* Try it out at [try.jsonata.org](http://try.jsonata.org/)
* Install the module from [NPM](https://www.npmjs.com/package/jsonata)
* Fork the repo on [GitHub](https://github.com/jsonata-js/jsonata)

## The language and its reference implementation

JSONata is a language, with more than a dozen implementations in different host languages (see [Implementations of JSONata](#implementations-of-jsonata)). This site documents the language and its official reference implementation, the `jsonata` package for JavaScript.

- The Language Guide, Cookbook, Operators and Function Library describe the language, and apply to every implementation.
- The JavaScript Library section, and [Using JSONata in a Node application](using-nodejs) and [Using JSONata in a Web page](using-browser), describe the reference implementation: how to install it, its API, its guardrails, and how to contribute to it.

The reference implementation, this documentation and the [conformance test suite](contributing#jsonata-conformance-test-suite) together define the syntax and semantics of JSONata. If you find that they disagree, please [report it](https://github.com/jsonata-js/jsonata/issues).

## Implementations of JSONata

The following are known implementations of JSONata in addition to the reference implementation.

|Language|Link|Notes|JSONata version|
|---|---|---|---|
|C|https://github.com/qlyoung/jsonata-c|Runs JSONata in embedded JS engine|1.8.3|
|C++|https://github.com/rayokota/jsonata-cpp|Native port of reference|2.1.0|
|Go|https://github.com/jsonata-go/jsonata|Native implementation|2.0.6|
|Go|https://github.com/RecoLabs/gnata|Native implementation|2.x|
|Go|https://github.com/blues/jsonata-go|Native implementation|1.5.4|
|Go|https://github.com/yxuco/gojsonata|Native implementation| |
|Java|https://github.com/IBM/JSONata4Java|Native implementation| |
|Java|https://github.com/dashjoin/jsonata-java|Native port of reference|2.1.0|
|.NET|https://github.com/mikhail-barg/jsonata.net.native|Native implementation|2.1.0|
|.NET|https://github.com/corvus-dotnet/Corvus.JsonSchema|Native implementation|2.1.0|
|Python|https://github.com/qlyoung/pyjsonata|API bindings based on C bindings|1.8.3|
|Python|https://github.com/rayokota/jsonata-python|Native port of reference|2.1.0|
|Rust|https://github.com/johanventer/jsonata-rust|Implementation work in progress| |
|Rust|https://github.com/Stedi/jsonata-rs|Actively-developed fork of jsonata-rust| |
|Rust|https://github.com/thkprado/jlens|Native port of reference; also WebAssembly (npm) and Python bindings|2.2.2|

## Find out more

* Introduction at [London Node User Group meetup](https://www.youtube.com/watch?v=TDWf6R8aqDo)

---
id: using-nodejs
title: Using JSONata in a Node application
sidebar_label: In NodeJS
---

## Installing from NPM

```
npm install jsonata
```

The package contains:

- `jsonata.js`, which `require('jsonata')` and `import jsonata from 'jsonata'` load
- `jsonata.min.js`, a minified copy for use [in a web page](using-browser)
- `jsonata-es5.js` and `jsonata-es5.min.js`, for older JavaScript engines (see [ES5 runtimes](#es5-runtimes))
- `jsonata.d.ts`, the TypeScript type definitions

## Example nodejs application

```
const jsonata = require('jsonata');

const data = {
    example: [
        {value: 4},
        {value: 7},
        {value: 13}
    ]
};

(async () => {
    const expression = jsonata('$sum(example.value)');
    const result = await expression.evaluate(data);  // returns 24
})()
```

See [Embedding and Extending JSONata](embedding-extending) for the rest of the API.

## ES5 runtimes

For a JavaScript engine that only supports ES5, use `jsonata-es5.js`, or its minified copy `jsonata-es5.min.js`.  These are compiled to ES5, and include the runtime that the compiled `async` functions need.

They also use some built-in objects that ES5 doesn't have, so the engine must provide `Promise`, `Symbol`, `Set` and `Object.assign`, either natively or from polyfills loaded before JSONata.


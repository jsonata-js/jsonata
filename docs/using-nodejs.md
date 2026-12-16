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

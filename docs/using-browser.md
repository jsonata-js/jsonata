---
id: using-browser
title: Using JSONata in a Web page
sidebar_label: In a Web Page
---

Load `jsonata.min.js` with a `<script>` tag, for example from a CDN, as in the page below.  It defines a global `jsonata` function, which works as it does [in Node.js](using-nodejs).  For a browser that only supports ES5, load `jsonata-es5.min.js` instead (see [ES5 runtimes](using-nodejs#es5-runtimes)).

Example HTML page

```
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>JSONata test</title>
    <script src="https://cdn.jsdelivr.net/npm/jsonata/jsonata.min.js"></script>
    <script>
      async function greeting() {
        var json = JSON.parse(document.getElementById('json').value);
        var result = await jsonata('"Hello, " & name').evaluate(json);
        document.getElementById('greeting').innerHTML = result;
      }
    </script>
  </head>
  <body>
    <textarea id="json">{ "name": "Wilbur" }</textarea>
    <button onclick="greeting()">Click me</button>
    <p id="greeting"></p>
  </body>
</html>
```
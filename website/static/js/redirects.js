// Sends links to sections that have moved to another page, and to pages that have been merged into another, to their new place.
// A link to a section is sent on only if the page doesn't have that section, so the older versions of the documentation,
// which still have them, are left alone.
(function () {
  var moved = {
    programming: {
      'comments': 'syntax#comments',
      'conditional-logic': 'conditional-logic',
      'ternary-operator--': 'conditional-logic#choose-with-a-condition--',
      'elvisdefault-operator-': 'conditional-logic#a-default-for-a-false-value-',
      'coalescing-operator-': 'conditional-logic#a-default-for-a-missing-value-',
      'variables': 'variables',
      'built-in-variables': 'variables#built-in-variables',
      'variable-binding': 'variables#binding-a-variable',
      'advanced-example---the-y-combinator': 'programming#recursive-functions'
    },
    'using-nodejs': {
      'es5-runtimes': 'embedding-extending#older-javascript-engines'
    },
    predicate: {
      'singleton-array-and-value-equivalence': 'simple#always-returning-an-array',
      'wildcards': 'simple#wildcards',
      'navigate-arbitrary-depths': 'simple#descendants'
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    var path = window.location.pathname.replace(/(\.html|\/)$/, '');
    var base = path.substring(0, path.lastIndexOf('/') + 1);
    var page = path.substring(base.length);
    var hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    var merged = document.querySelector('[data-moved-to]');
    if (merged) {
      window.location.replace(base + merged.getAttribute('data-moved-to') + window.location.hash);
    } else if (hash && !document.getElementById(hash) && moved[page] && moved[page][hash]) {
      window.location.replace(base + moved[page][hash]);
    }
  });
})();

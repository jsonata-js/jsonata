/**
 * © Copyright IBM Corp. 2016, 2018 All Rights Reserved
 *   Project name: JSONata
 *   This project is licensed under the MIT License, see LICENSE
 */

var utils = require('./utils');

const signature = (() => {
    'use strict';

    // A mapping between the function signature symbols and the full plural of the type
    // Expected to be used in error messages
    var arraySignatureMapping = {
        "a": "arrays",
        "b": "booleans",
        "f": "functions",
        "n": "numbers",
        "o": "objects",
        "s": "strings",
        "j": "JSON values",
        "u": "Booleans, numbers, strings or nulls"
    };

    // the type symbols that each union type symbol stands for
    var unionTypes = {
        "u": "bnsl",
        "j": "bnsloa",
        "x": "bnsloaf"
    };

    /**
     * Parses a function signature definition and returns a validation function
     * @param {string} signature - the signature between the <angle brackets>
     * @returns {Function} validation function
     */
    function parseSignature(signature) {
        // create a Regex that represents this signature and return a function that when invoked,
        // returns the validated (possibly fixed-up) arguments, or throws a validation error
        // step through the signature, one symbol at a time
        var position = 1;
        var params = [];
        var param = Object.create(null);
        var prevParam = param;
        while (position < signature.length) {
            var symbol = signature.charAt(position);
            if (symbol === ':') {
                // TODO figure out what to do with the return type
                // ignore it for now
                break;
            }

            var next = function () {
                params.push(param);
                prevParam = param;
                param = Object.create(null);
            };

            var findClosingBracket = function (str, start, openSymbol, closeSymbol) {
                // returns the position of the closing symbol (e.g. bracket) in a string
                // that balances the opening symbol at position start
                var depth = 1;
                var position = start;
                while (position < str.length) {
                    position++;
                    symbol = str.charAt(position);
                    if (symbol === closeSymbol) {
                        depth--;
                        if (depth === 0) {
                            // we're done
                            break; // out of while loop
                        }
                    } else if (symbol === openSymbol) {
                        depth++;
                    }
                }
                return position;
            };

            switch (symbol) {
                case 's': // string
                case 'n': // number
                case 'b': // boolean
                case 'l': // not so sure about expecting null?
                case 'o': // object
                    param.regex = '[' + symbol + 'm]';
                    param.type = symbol;
                    next();
                    break;
                case 'a': // array
                    //  normally treat any value as singleton array
                    param.regex = '[asnblfom]';
                    param.type = symbol;
                    param.array = true;
                    next();
                    break;
                case 'f': // function
                    param.regex = 'f';
                    param.type = symbol;
                    next();
                    break;
                case 'u': // Boolean, number, string or null
                    param.regex = '[bnslm]';
                    param.type = symbol;
                    next();
                    break;
                case 'j': // any JSON type
                    param.regex = '[asnblom]';
                    param.type = symbol;
                    next();
                    break;
                case 'x': // any type
                    param.regex = '[asnblfom]';
                    param.type = symbol;
                    next();
                    break;
                case '-': // use context if param not supplied
                    prevParam.context = true;
                    prevParam.contextRegex = new RegExp(prevParam.regex); // pre-compiled to test the context type at runtime
                    prevParam.regex += '?';
                    break;
                case '?': // optional param
                case '+': // one or more
                    prevParam.regex += symbol;
                    break;
                case '(': // choice of types
                    // search forward for matching ')'
                    var endParen = findClosingBracket(signature, position, '(', ')');
                    var choice = signature.substring(position + 1, endParen);
                    if (choice.indexOf('<') === -1) {
                        // no parameterized types, simple regex
                        param.regex = '[' + choice.replace(/[ujx]/g, function (union) {
                            return unionTypes[union];
                        }) + 'm]';
                    } else {
                        // TODO harder
                        throw {
                            code: "S0402",
                            stack: (new Error()).stack,
                            value: choice,
                            offset: position
                        };
                    }
                    param.type = '(' + choice + ')';
                    position = endParen;
                    next();
                    break;
                case '<': // type parameter - can only be applied to 'a' and 'f'
                    if (prevParam.type === 'a' || prevParam.type === 'f') {
                        // search forward for matching '>'
                        var endPos = findClosingBracket(signature, position, '<', '>');
                        prevParam.subtype = signature.substring(position + 1, endPos);
                        position = endPos;
                    } else {
                        throw {
                            code: "S0401",
                            stack: (new Error()).stack,
                            value: prevParam.type,
                            offset: position
                        };
                    }
                    break;
            }
            position++;
        }
        var regexStr = '^' +
            params.map(function (param) {
                return '(' + param.regex + ')';
            }).join('') +
            '$';
        new RegExp(regexStr);
        var atoms = params.map(toAtom);
        var getSymbol = function (value) {
            var symbol;
            if (utils.isFunction(value)) {
                symbol = 'f';
            } else {
                var type = typeof value;
                switch (type) {
                    case 'string':
                        symbol = 's';
                        break;
                    case 'number':
                        symbol = 'n';
                        break;
                    case 'boolean':
                        symbol = 'b';
                        break;
                    case 'object':
                        if (value === null) {
                            symbol = 'l';
                        } else if (Array.isArray(value)) {
                            symbol = 'a';
                        } else {
                            symbol = 'o';
                        }
                        break;
                    case 'undefined':
                    default:
                        // any value can be undefined, but should be allowed to match
                        symbol = 'm'; // m for missing
                }
            }
            return symbol;
        };

        var throwValidationError = function (badArgs, badSig) {
            // the error is at the first argument that the parameters before it can't take
            var low = 0;
            var high = atoms.length;
            while (low < high) {
                var middle = Math.floor((low + high) / 2);
                if (matchAtoms(atoms.slice(0, middle + 1), badSig, false) === null) {
                    high = middle;
                } else {
                    low = middle + 1;
                }
            }
            var goodTo = low === 0 ? 0 : matchAtoms(atoms.slice(0, low), badSig, false).join('').length;
            throw {
                code: "T0410",
                stack: (new Error()).stack,
                value: badArgs[goodTo],
                index: goodTo + 1
            };
        };

        return {
            definition: signature,
            validate: function (args, context) {
                var suppliedSig = '';
                args.forEach(function (arg) {
                    suppliedSig += getSymbol(arg);
                });
                var isValid = matchAtoms(atoms, suppliedSig, true);
                if (isValid) {
                    var validatedArgs = [];
                    var argIndex = 0;
                    params.forEach(function (param, index) {
                        var arg = args[argIndex];
                        var match = isValid[index];
                        if (match === '') {
                            if (param.context && param.contextRegex) {
                                // substitute context value for missing arg
                                // first check that the context value is the right type
                                var contextType = getSymbol(context);
                                // test contextType against the regex for this arg (without the trailing ?)
                                if (param.contextRegex.test(contextType)) {
                                    validatedArgs.push(context);
                                } else {
                                    // context value not compatible with this argument
                                    throw {
                                        code: "T0411",
                                        stack: (new Error()).stack,
                                        value: context,
                                        index: argIndex + 1
                                    };
                                }
                            } else {
                                validatedArgs.push(arg);
                                argIndex++;
                            }
                        } else {
                            // may have matched multiple args (if the regex ends with a '+')
                            // split into single tokens
                            match.split('').forEach(function (single) {
                                arg = args[argIndex];
                                if (param.type === 'a') {
                                    if (single === 'm') {
                                        // missing (undefined)
                                        arg = undefined;
                                    } else {
                                        var arrayOK = true;
                                        // is there type information on the contents of the array?
                                        if (typeof param.subtype !== 'undefined') {
                                            var itemTypes = unionTypes[param.subtype];
                                            if (single !== 'a' && (typeof itemTypes === 'undefined' ? match !== param.subtype : itemTypes.indexOf(single) === -1)) {
                                                arrayOK = false;
                                            } else if (single === 'a' && typeof itemTypes !== 'undefined') {
                                                arrayOK = arg.every(function (val) {
                                                    return itemTypes.indexOf(getSymbol(val)) !== -1;
                                                });
                                            } else if (single === 'a') {
                                                if (arg.length > 0) {
                                                    var itemType = getSymbol(arg[0]);
                                                    if (itemType !== param.subtype.charAt(0)) { // TODO recurse further
                                                        arrayOK = false;
                                                    } else {
                                                        // make sure every item in the array is this type
                                                        var differentItems = arg.filter(function (val) {
                                                            return (getSymbol(val) !== itemType);
                                                        });
                                                        arrayOK = (differentItems.length === 0);
                                                    }
                                                }
                                            }
                                        }
                                        if (!arrayOK) {
                                            throw {
                                                code: "T0412",
                                                stack: (new Error()).stack,
                                                value: arg,
                                                index: argIndex + 1,
                                                type: arraySignatureMapping[param.subtype]
                                            };
                                        }
                                        // the function expects an array. If it's not one, make it so
                                        if (single !== 'a') {
                                            arg = [arg];
                                        }
                                    }
                                    validatedArgs.push(arg);
                                    argIndex++;
                                } else {
                                    validatedArgs.push(arg);
                                    argIndex++;
                                }
                            });
                        }
                    });
                    return validatedArgs;
                }
                throwValidationError(args, suppliedSig);
            }
        };
    }

    /**
     * Describes the regular expression of a parameter as an atom: a bitmask of the symbols that it accepts, how many it
     * takes, and whether it takes as few as it can (lazy) rather than as many
     * @param {Object} param - the parameter
     * @returns {Object} the atom
     */
    function toAtom(param) {
        var bracketed = param.regex.charAt(0) === '[';
        var end = bracketed ? param.regex.indexOf(']') + 1 : 1;
        var quantifier = param.regex.substring(end);
        var symbols = bracketed ? param.regex.substring(1, end - 1) : param.regex.charAt(0);
        var mask = 0;
        for (var i = 0; i < symbols.length; i++) {
            mask |= symbolBit(symbols, i);
        }
        return {
            mask: mask,
            min: quantifier.charAt(0) === '?' ? 0 : 1,
            max: quantifier.charAt(0) === '+' ? Infinity : 1,
            lazy: quantifier.charAt(1) === '?'
        };
    }

    /**
     * Matches the symbols of the arguments to atoms as the regular expression of the atoms would, but without
     * backtracking: each atom takes the longest run of symbols (or the shortest, if it is lazy) that leaves a match for
     * the atoms after it
     * @param {Array} atoms - the atoms
     * @param {string} symbols - the symbols of the arguments
     * @param {boolean} toEnd - true if the atoms must match all of the symbols
     * @returns {Array|null} the symbols that each atom matched, or null if the atoms don't match
     */
    function matchAtoms(atoms, symbols, toEnd) {
        var matched = takeRuns(atoms, symbols, toEnd);
        if (matched === null) {
            var fits = fitTable(atoms, symbols, toEnd);
            if (fits[0][0]) {
                matched = takeRuns(atoms, symbols, toEnd, fits);
            }
        }
        return matched;
    }

    /**
     * Gives each atom in turn the run of symbols that it prefers: the longest, or the shortest if it is lazy, or, given a
     * table of where the atoms fit, the longest or shortest that leaves a match for the atoms after it
     * @param {Array} atoms - the atoms
     * @param {string} symbols - the symbols of the arguments
     * @param {boolean} toEnd - true if the atoms must match all of the symbols
     * @param {Array} [fits] - the table that fitTable makes
     * @returns {Array|null} the symbols that each atom took, or null if they don't match
     */
    function takeRuns(atoms, symbols, toEnd, fits) {
        var matched = [];
        var start = 0;
        for (var i = 0; i < atoms.length; i++) {
            var atom = atoms[i];
            var longest = start;
            while (longest - start < atom.max && accepts(atom, symbols, longest)) {
                longest++;
            }
            if (longest - start < atom.min) {
                return null;
            }
            var end = atom.lazy ? start + atom.min : longest;
            while (fits && !fits[i + 1][end]) {
                end += atom.lazy ? 1 : -1;
            }
            matched.push(symbols.substring(start, end));
            start = end;
        }
        return !toEnd || start === symbols.length ? matched : null;
    }

    /**
     * Makes a table of where atoms fit: for each atom, and each position in the symbols, whether that atom and the
     * atoms after it match the symbols from that position
     * @param {Array} atoms - the atoms
     * @param {string} symbols - the symbols of the arguments
     * @param {boolean} toEnd - true if the atoms must match all of the symbols
     * @returns {Array} for each atom, and one more for the end, a Uint8Array of the positions
     */
    function fitTable(atoms, symbols, toEnd) {
        var length = symbols.length;
        var fits = new Array(atoms.length + 1);
        fits[atoms.length] = new Uint8Array(length + 1);
        for (var p = 0; p <= length; p++) {
            fits[atoms.length][p] = !toEnd || p === length ? 1 : 0;
        }
        for (var i = atoms.length - 1; i >= 0; i--) {
            var atom = atoms[i];
            var run = 0;
            var nextFit = length + 1;
            var nextFitAfter = length + 1;
            fits[i] = new Uint8Array(length + 1);
            for (p = length; p >= 0; p--) {
                nextFitAfter = nextFit;
                if (fits[i + 1][p]) {
                    nextFit = p;
                }
                run = accepts(atom, symbols, p) ? run + 1 : 0;
                fits[i][p] = (atom.min === 0 ? nextFit : nextFitAfter) <= p + Math.min(atom.max, run) ? 1 : 0;
            }
        }
        return fits;
    }

    /**
     * Tests whether an atom accepts the symbol at a position
     * @param {Object} atom - the atom
     * @param {string} symbols - the symbols of the arguments
     * @param {number} position - the position
     * @returns {boolean} true if there is a symbol at the position, and the atom accepts it
     */
    function accepts(atom, symbols, position) {
        return position < symbols.length && (atom.mask & symbolBit(symbols, position)) !== 0;
    }

    /**
     * Gives the bit of a symbol, a lowercase letter, in the bitmasks of atoms
     * @param {string} symbols - symbols
     * @param {number} position - the position of the symbol
     * @returns {number} the bit
     */
    function symbolBit(symbols, position) {
        return 1 << (symbols.charCodeAt(position) - 97);
    }

    return parseSignature;
})();

module.exports = signature;

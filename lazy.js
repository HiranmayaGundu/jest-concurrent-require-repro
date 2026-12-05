// Stands in for a library that loads part of itself on first use.
// undici, for example, requires its HTTP/1 parser only when it opens
// its first HTTP/1 connection.
let parser;

exports.parse = function parse(input) {
  parser ??= require('./parser');
  return parser.parse(input);
};

/**
 * This file combines the contents of three JSON book files into a single file for populating the database.
 */
const books1 = require('./books1.json');
const books2 = require('./books2.json');
const books3 = require('./books3.json');

const Books = [
    ...books1, 
    ...books2,
    ...books3,
]

module.exports = Books;
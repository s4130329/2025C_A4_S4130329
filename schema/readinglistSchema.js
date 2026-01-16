/**
* RMIT University Vietnam
* Course: COSC3060 Web Programming Studio
* Semester: 2025C
* Assessment: Fullstack in-class Lab Test
* Author: Taewoon Park
* ID: S4130329
* Acknowledgement: RMIT Course materials (Week 1-12 slides and labs), MDN Web Docs, and Mongoose Documentation.
*/
const mongoose = require('mongoose');

const readinglistSchema = new mongoose.Schema({
    name: { type: String, required: true },
    books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }] 
});

const ReadingList = mongoose.model('ReadingList', readinglistSchema);
module.exports = { ReadingList };
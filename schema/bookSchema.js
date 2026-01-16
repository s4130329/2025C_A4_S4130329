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

const bookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'Author', required: true },
    year: { type: Number, required: true },
    image: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    description: { type: String, required: true }
});

const Book = mongoose.model('Book', bookSchema);
module.exports = { Book };



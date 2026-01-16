/**
* RMIT University Vietnam
* Course: COSC3060 Web Programming Studio
* Semester: 2025C
* Assessment: Fullstack in-class Lab Test
* Author: Taewoon Park
* ID: S4130329
* Acknowledgement: RMIT Course materials (Week 1-12 slides and labs), MDN Web Docs, and Mongoose Documentation.
*/

require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const { dbconnect } = require('./db/dbconnect');


const { Book } = require('./schema/bookSchema');
const { Category } = require('./schema/categorySchema');
const { Author } = require('./schema/authorSchema');
const { ReadingList } = require('./schema/readinglistSchema');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(cookieParser());
app.set('view engine', 'ejs');

// Database Connection
dbconnect(process.env.MONGODB_CONNECTION_STRING);

// --- ROUTES ---


app.get('/', async (req, res) => {
    try {
        const { search, category } = req.query;
        let query = {};

        
        if (search) {
            const authors = await Author.find({ name: { $regex: search, $options: 'i' } });
            const categories = await Category.find({ name: { $regex: search, $options: 'i' } });
            
            const authorIds = authors.map(a => a._id);
            const categoryIds = categories.map(c => c._id);

            query = {
                $or: [
                    { title: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } },
                    { author: { $in: authorIds } },
                    { category: { $in: categoryIds } }
                ]
            };
        }

        
        if (category && category !== 'All') {
            const catObj = await Category.findOne({ name: category });
            if (catObj) query.category = catObj._id;
        }

        const books = await Book.find(query).populate('author').populate('category');
        const categories = await Category.find();

        
        const cart = req.cookies.bookCart ? JSON.parse(req.cookies.bookCart) : [];

        res.render('books', { 
            books, 
            categories, 
            selectedCategory: category, 
            cartCount: cart.length 
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});


app.get('/books/:id/details', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id).populate('author').populate('category');
        
        
        const relatedBooks = await Book.find({
            _id: { $ne: book._id },
            $or: [
                { author: book.author._id },
                { category: book.category._id }
            ]
        }).populate('author').populate('category');

        const cart = req.cookies.bookCart ? JSON.parse(req.cookies.bookCart) : [];

        res.render('details', { book, relatedBooks, cartCount: cart.length });
    } catch (err) {
        res.status(404).send("Book not found");
    }
});


app.get('/readinglist', async (req, res) => {
    try {
        
        const cartIds = req.cookies.bookCart ? JSON.parse(req.cookies.bookCart) : [];
        const cartBooks = await Book.find({ _id: { $in: cartIds } }).populate('author').populate('category');

       
        const savedLists = await ReadingList.find().populate({
            path: 'books',
            populate: { path: 'author category' }
        });

        res.render('readinglist', { 
            cartBooks, 
            savedLists, 
            cartCount: cartIds.length 
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading reading list");
    }
});


app.post('/cart/add/:id', (req, res) => {
    const bookId = req.params.id;
    let cart = req.cookies.bookCart ? JSON.parse(req.cookies.bookCart) : [];
    
    if (!cart.includes(bookId)) {
        cart.push(bookId);
    }
    
    res.cookie('bookCart', JSON.stringify(cart));
    res.redirect('back');
});


app.post('/cart/remove/:id', (req, res) => {
    const bookId = req.params.id;
    let cart = req.cookies.bookCart ? JSON.parse(req.cookies.bookCart) : [];
    
    cart = cart.filter(id => id !== bookId);
    
    res.cookie('bookCart', JSON.stringify(cart));
    res.redirect('/readinglist');
});


app.post('/readinglist', async (req, res) => {
    try {
        const { name } = req.body;
        const cartIds = req.cookies.bookCart ? JSON.parse(req.cookies.bookCart) : [];

        if (cartIds.length > 0 && name) {
            await ReadingList.create({ name, books: cartIds });
            res.clearCookie('bookCart'); 
        }
        res.redirect('/readinglist');
    } catch (err) {
        console.error(err);
        res.redirect('/readinglist');
    }
});


app.post('/readinglist/delete/:id', async (req, res) => {
    try {
        await ReadingList.findByIdAndDelete(req.params.id);
        res.redirect('/readinglist');
    } catch (err) {
        res.status(500).send("Error deleting list");
    }
});

// Port number
const port = process.env.PORT || 3000;

// Start the server
app.listen(port, () => {
    console.log(`Server is listening on http://localhost:${port}`);
}) 








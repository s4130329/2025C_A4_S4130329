/*
* This file defines a function that accepts a connection string, establishes a connection to the MongoDB Atlas database, and returns a corresponding Mongoose * * object for interacting with the database.
*/

const mongoose = require('mongoose');

const dbconnect = async (connstr) => {
    try {
        await mongoose.connect(connstr);
        console.log('Connected to MongoDB Atlas');
        return mongoose;
    } catch (err) {
        console.error('DB connection error:', err.message);
    }
}

module.exports = {mongoose, dbconnect}
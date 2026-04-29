const Book = require('../models/Book');
const Issue = require('../models/Issue');
const User = require('../models/User'); // <--- THIS LINE IS LIKELY MISSING
const mongoose = require('mongoose'); // Add this at the top

// Get statistics for Admin Chart
exports.getStats = async (req, res) => {
    try {
        const total = await Book.countDocuments();
        const borrowed = await Book.countDocuments({ status: 'Borrowed' });
        const available = total - borrowed;
        
        res.json({
            labels: ['Available', 'Borrowed'],
            datasets: [{
                data: [available, borrowed],
                backgroundColor: ['#48bb78', '#e53e3e']
            }]
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Add a new book (Admin Only)
exports.addBook = async (req, res) => {
    try {
        const newBook = new Book(req.body);
        await newBook.save();
        res.status(201).json(newBook);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// Get all books with Search
exports.getAllBooks = async (req, res) => {
    const { search } = req.query;
    let query = {};
    if (search) {
        query = { title: { $regex: search, $options: 'i' } };
    }
    const books = await Book.find(query);
    res.json(books);
};

exports.addToWishlist = async (req, res) => {
    const { userId, bookId } = req.body;

    // Check if the IDs are actually provided before calling the database
    if (!userId || userId === "undefined" || !bookId) {
        return res.status(400).json({ message: "Invalid User or Book ID provided." });
    }

    try {
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $addToSet: { wishlist: bookId } },
            { new: true }
        );
        res.status(200).json(updatedUser);
    } catch (err) {
        console.error("Backend Error:", err); // This prints the error in your terminal
        res.status(500).json({ message: "Database Error", error: err.message });
    }
};
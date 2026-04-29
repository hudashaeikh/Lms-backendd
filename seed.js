const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Book = require('./models/Book');
require('dotenv').config();

const seedDB = async () => {
    // Connect to 'lms' database
    await mongoose.connect('mongodb://localhost:27017/lms');

    // Clear existing data
    await User.deleteMany({});
    await Book.deleteMany({});

    // Create Admin and User
    const hashedPW = await bcrypt.hash('password123', 10);
    const users = [
        { name: 'Admin User', email: 'admin@lms.com', password: hashedPW, role: 'admin' },
        { name: 'Student One', email: 'student@lms.com', password: hashedPW, role: 'user' }
    ];
    await User.insertMany(users);

    // Create Premium Books
    const books = [
        {
            title: "The Great Gatsby",
            author: "F. Scott Fitzgerald",
            category: "Fiction",
            coverImage: "https://m.media-amazon.com/images/I/71FTb9X6wsL.jpg",
            pdfUrl: "https://www.gutenberg.org/files/64317/64317-pdf.pdf",
            status: "Available"
        },
        {
            title: "Eloquent JavaScript",
            author: "Marijn Haverbeke",
            category: "Technology",
            coverImage: "https://m.media-amazon.com/images/I/81HmiYyg63L.jpg",
            pdfUrl: "https://eloquentjavascript.net/Eloquent_JavaScript.pdf",
            status: "Borrowed"
        },
        {
            title: "Atomic Habits",
            author: "James Clear",
            category: "Personal Development",
            coverImage: "https://m.media-amazon.com/images/I/91bYsX41DVL.jpg",
            pdfUrl: "https://jamesclear.com/atomic-habits",
            status: "Available"
        }
    ];
    await Book.insertMany(books);

    console.log("Database Seeded Successfully! Admin: admin@lms.com / password123");
    process.exit();
};

seedDB();
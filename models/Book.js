const mongoose = require('mongoose');
const bookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, required: true },
    coverImage: { type: String, required: true }, // URL to image
    pdfUrl: { type: String, required: true },    // URL to PDF
    status: { type: String, default: 'Available' }
});
module.exports = mongoose.model('Book', bookSchema);
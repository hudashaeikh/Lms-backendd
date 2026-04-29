const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: String,
    bookTitle: String,
    issueDate: {
        type: Date,
        default: Date.now 
    },
    dueDate: {
        type: Date,
        required: false 
    },
    status: {
        type: String,
        enum: ['Pending', 'Issued', 'Returned', 'Cleared'],
        default: 'Pending'
    },
    fineAmount: { type: Number, default: 0 },
    isPaid: { type: Boolean, default: false },
    returnDate: { type: Date }
});

module.exports = mongoose.model('Issue', issueSchema);
const Issue = require('../models/Issue');
const Book = require('../models/Book');
const User = require('../models/User');
const mongoose = require('mongoose'); 



const issueBook = async (req, res) => {
    try {
        const { bookId, userId, userName, bookTitle } = req.body;

        const newIssue = new Issue({ 
            bookId, 
            userId, 
            userName, 
            bookTitle, 
            status: 'Pending' 
            // Notice: No dueDate here yet!
        });
        
        await newIssue.save();
        res.status(201).json({ message: "Request sent!" });
    } catch (err) {
        // This is where your 'dueDate required' error was being caught
        res.status(500).json({ message: err.message });
    }
};

const approveRequest = async (req, res) => {
    try {
        const { issueId } = req.params;
        const issue = await Issue.findById(issueId);
        
        // NOW we create the date
        const approvedDueDate = new Date();
        approvedDueDate.setDate(approvedDueDate.getDate() + 7); 

        issue.status = 'Issued';
        issue.issueDate = new Date();
        issue.dueDate = approvedDueDate; // <--- This fulfills the requirement later
        
        await issue.save();
        await Book.findByIdAndUpdate(issue.bookId, { status: 'Borrowed' });

        res.status(200).json({ message: "Approved!" });
    } catch (err) {
        res.status(500).json(err);
    }
};


// 2. ADMIN: Get all issues
const getIssues = async (req, res) => {
    try {
        const issues = await Issue.find().populate('bookId userId');
        res.json(issues);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



const getUserIssues = async (req, res) => {
    try {
        const { userId } = req.params;
        // 1. Check if userId is a valid 24-character hex string
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            console.log(`[Validation] Invalid ID received: ${userId}`);
            return res.status(200).json([]); // Return empty array, don't crash
        }

        // 2. Force convert to ObjectId to match DB Type
        const searchId = new mongoose.Types.ObjectId(userId);

// 2. Single declaration with .populate
        const issues = await Issue.find({ userId: searchId })
            .populate('bookId')
            .sort({ issueDate: -1 });

        res.json(issues);
    } catch (err) {
        console.error("Error fetching user issues:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};


// 4. ADMIN: Return Logic
const returnBook = async (req, res) => {
    try {
        const { issueId } = req.params;
        const issue = await Issue.findById(issueId);

        if (!issue) return res.status(404).json({ message: "Issue not found" });

        const today = new Date();
        const dueDate = new Date(issue.dueDate);
        today.setHours(0,0,0,0);
        dueDate.setHours(0,0,0,0);

        let fine = 0;
        if (today > dueDate) {
            const diffTime = Math.abs(today - dueDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            fine = diffDays * 10; 
        }

        issue.status = 'Returned';
        issue.returnDate = new Date();
        issue.fineAmount = fine;
        issue.isPaid = (fine === 0);
        await issue.save();

        await Book.findByIdAndUpdate(issue.bookId, { status: 'Available' });

        res.status(200).json({ message: "Success", fineAmount: fine, status: "Returned" });
    } catch (err) {
        res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// 5. USER: Final Clear Logic


// Replace the old updateIssueStatus with this to remove the warning
const updateIssueStatus = async (req, res) => {
    try {
        const { issueId } = req.params;
        const { status } = req.body;

        const updatedIssue = await Issue.findByIdAndUpdate(
            issueId, 
            { status: status }, 
            { returnDocument: 'after' } // <--- Replaces { new: true }
        );

        res.status(200).json(updatedIssue);
    } catch (err) {
        res.status(500).json({ message: "Error updating status", error: err });
    }
};

module.exports = { 
    issueBook, 
    getIssues, 
    getUserIssues, 
    returnBook, 
    updateIssueStatus,
    approveRequest
};
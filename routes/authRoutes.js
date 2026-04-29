const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Signup Route
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword, role });
        await newUser.save();
        res.status(201).json("User Registered");
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Login Route
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json("Invalid Credentials");
    }
    const token = jwt.sign({ id: user._id, role: user.role }, 'SECRET_KEY', { expiresIn: '1d' });
    res.json({ token, role: user.role, name: user.name, userId: user._id });
});

// Get specific user's wishlist
router.get('/wishlist/:userId', async (req, res) => {
    try {
        // Use .populate to turn Book IDs into full Book Objects
        const user = await User.findById(req.params.userId).populate('wishlist');
        if (!user) return res.status(404).json("User not found");
        
        res.json(user.wishlist); 
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// 1. Get all users (so the admin can see the list)
router.get('/users', async (req, res) => {
    try {
        const users = await User.find({}, 'name email role'); // Only get necessary fields
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: "Error fetching users" });
    }
});

router.put('/update-role/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;
        
        // Use the email sent in headers (we will set this in the frontend call)
        const requesterEmail = req.headers['admin-email']; 

        // STRICT SECURITY: Only this exact email can change roles
        if (requesterEmail !== 'admin@gmail.com') {
            return res.status(403).json({ 
                message: "Access Denied: Only the Master Admin can change staff roles." 
            });
        }

        const updatedUser = await User.findByIdAndUpdate(userId, { role }, { new: true });
        res.json({ message: "Staff list updated.", user: updatedUser });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
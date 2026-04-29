const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // 1. SECURITY LOGIC: Force 'user' role unless it's your specific email
        let assignedRole = 'user'; 
        if (email.toLowerCase() === 'admin@gmail.com') {
            assignedRole = 'admin';
        }

        // 2. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Create the user with the SECURELY assigned role
        const user = new User({ 
            name, 
            email, 
            password: hashedPassword, 
            role: assignedRole 
        });

        await user.save();
        res.status(201).json({ message: `User created as ${assignedRole}` });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // 1. Always look for a FRESH user in the database
        const user = await User.findOne({ email: email.toLowerCase().trim() });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        // 2. CRITICAL: Send the SPECIFIC data for THIS user
        res.status(200).json({
            token,
            role: user.role,  // This must come from the 'user' variable above
            name: user.name,
            userId: user._id,
            email: user.email
        });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const issueRoutes = require('./routes/issueRoutes'); 

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect('mongodb://localhost:27017/lms')
    .then(() => console.log("Connected to MongoDB Compass"))
    .catch(err => console.log(err));

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/issues', issueRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
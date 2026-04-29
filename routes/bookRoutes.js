const express = require('express');
const router = express.Router();
const { getStats, addBook, getAllBooks, addToWishlist } = require('../controllers/bookController');

router.get('/stats', getStats);
router.post('/add', addBook);
router.get('/', getAllBooks);
router.post('/wishlist', addToWishlist);

module.exports = router;
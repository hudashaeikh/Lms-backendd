const express = require('express');
const router = express.Router();
// 1. Destructure all functions, adding 'updateIssueStatus' for the final clear
const { 
    issueBook, 
    getIssues, 
    getUserIssues, 
    returnBook, 
    approveRequest,
    updateIssueStatus // <--- New function to handle the 'Cleared' logic
} = require('../controllers/issueController');

// Get issues for a SPECIFIC user
router.get('/user/:userId', getUserIssues); 

// Admin uses this to calculate fine and set status to 'Returned'
router.put('/return/:issueId', returnBook);

// User uses this to acknowledge and set status to 'Cleared' (Hides from UI)
router.put('/status/:issueId', updateIssueStatus);

router.put('/approve/:issueId', approveRequest);

router.get('/all', getIssues); 

router.post('/borrow', issueBook);

router.put('/approve/:issueId', approveRequest);

module.exports = router;
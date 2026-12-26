const express = require('express');
const router = express.Router();
const InsiderThreat = require('../models/InsiderThreat');
const { requireAuth, hasWorkspaceAccess } = require('../middleware/auth');

// GET /api/insider-threats/:workspaceId
// Get all recorded insider threats for a workspace
router.get('/:workspaceId', requireAuth, async (req, res) => {
  try {
    if (!hasWorkspaceAccess(req.user, req.params.workspaceId)) {
      return res.status(403).json({ message: 'Forbidden: cannot access another workspace.' });
    }
    const threats = await InsiderThreat.find({ workspaceId: req.params.workspaceId }).sort({ timestamp: -1 });
    res.status(200).json(threats);
  } catch (error) {
    console.error('Error fetching insider threats:', error);
    res.status(500).json({ message: 'Server error while fetching insider threats' });
  }
});

module.exports = router;

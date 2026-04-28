const express  = require('express');
const router   = express.Router();
const Survey   = require('../models/Survey');
const protect  = require('./auth').protect;   // same folder — correct path

// POST /api/surveys  — public, submit feedback
router.post('/', async (req, res) => {
  try {
    const { name, age, gender, lga, occupation, support, topIssue, rating } = req.body;
    if (!name || !age || !gender || !lga || !occupation || !support || !topIssue || !rating)
      return res.status(400).json({ success: false, message: 'Please fill in all required fields.' });

    const survey = await Survey.create(req.body);
    res.status(201).json({ success: true, message: 'Thank you! Your feedback has been recorded.', data: survey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// GET /api/surveys/analytics  — protected, dashboard stats
router.get('/analytics', protect, async (req, res) => {
  try {
    const total           = await Survey.countDocuments();
    const sentimentCounts = await Survey.aggregate([{ $group: { _id: '$sentiment', count: { $sum: 1 } } }]);
    const supportCounts   = await Survey.aggregate([{ $group: { _id: '$support',   count: { $sum: 1 } } }]);
    const lgaBreakdown    = await Survey.aggregate([{ $group: { _id: '$lga', total: { $sum: 1 }, avgRating: { $avg: '$rating' } } }, { $sort: { total: -1 } }]);
    const issueBreakdown  = await Survey.aggregate([{ $group: { _id: '$topIssue',  count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
    const ageBreakdown    = await Survey.aggregate([{ $group: { _id: '$age',        count: { $sum: 1 } } }]);
    const avgArr          = await Survey.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]);
    const recent          = await Survey.find().sort({ createdAt: -1 }).limit(10);

    res.json({
      success: true,
      data: {
        total,
        avgRating: avgArr[0]?.avg?.toFixed(1) || '0',
        sentimentCounts,
        supportCounts,
        lgaBreakdown,
        issueBreakdown,
        ageBreakdown,
        recent
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/surveys  — protected, list all
router.get('/', protect, async (req, res) => {
  try {
    const { sentiment, page = 1, limit = 20 } = req.query;
    const filter = sentiment ? { sentiment } : {};
    const total   = await Survey.countDocuments(filter);
    const surveys = await Survey.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    res.json({ success: true, total, pages: Math.ceil(total / limit), data: surveys });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/surveys/:id  — protected
router.delete('/:id', protect, async (req, res) => {
  try {
    await Survey.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
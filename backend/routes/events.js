const express = require('express');
const Event = require('../models/Event');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// --- GET ALL EVENTS ---
// Path: /api/events
// Access: Public
router.get('/', async (req, res) => {
    try {
        const events = await Event.find().sort({ date: 'asc' });
        res.json(events);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// --- CREATE A NEW EVENT ---
// Path: /api/events
// Access: Private (Requires token)
router.post('/', authMiddleware, async (req, res) => {
    const { title, department, date, time, location, type, description, image } = req.body;

    try {
        const newEvent = new Event({
            title,
            department,
            date,
            time,
            location,
            type,
            description,
            image,
            createdBy: req.user.id // Get user ID from the authMiddleware
        });

        const event = await newEvent.save();
        res.status(201).json(event);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- UPDATE AN EVENT ---
// Path: /api/events/:id
// Access: Private
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        let event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ msg: 'Event not found' });
        
        // Ensure user owns the event
        if (event.createdBy.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        event = await Event.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
        res.json(event);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- DELETE AN EVENT ---
// Path: /api/events/:id
// Access: Private
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        let event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ msg: 'Event not found' });

        // Ensure user owns the event
        if (event.createdBy.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }
        
        await Event.findByIdAndRemove(req.params.id);
        res.json({ msg: 'Event removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


module.exports = router;

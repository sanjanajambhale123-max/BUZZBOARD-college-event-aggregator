const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    department: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    location: { type: String, required: true },
    type: { type: String, required: true, enum: ['Fest', 'Workshop', 'Internship', 'Competition', 'Seminar'] },
    description: { type: String, required: true },
    image: { type: String, required: true },
    registrations: { type: Number, default: 0 },
    registeredUsers: [{ type: String }], // Storing user emails or IDs
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Event', EventSchema);

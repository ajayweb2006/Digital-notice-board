const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    branch: { type: String, required: true },
    year: { type: String, required: true },
    type: { type: String, required: true },
    fileUrl: { type: String }, // URL for the file to download
    datePosted: { type: Date, default: Date.now },
    archived: { type: Boolean, default: false },
});

module.exports = mongoose.model('Notice', NoticeSchema);

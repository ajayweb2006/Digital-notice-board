const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Notice = require('../models/Notice');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Set up multer for file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

const upload = multer({ storage: storage });

const router = express.Router();

// Serve static files from the 'uploads' directory
router.use('/uploads', express.static(uploadDir));

// Create Notice with file upload
router.post('/', upload.single('file'), async (req, res) => {
    try {
        console.log('Post request body:', req.body);
        console.log('Uploaded file:', req.file);

        if (!req.body.title || !req.body.description || !req.body.branch || !req.body.year || !req.body.type) {
            return res.status(400).json({ error: 'All fields (title, description, branch, year, type) are required' });
        }

        const fileUrl = req.file ? `/api/notices/uploads/${req.file.filename}` : null;
        const newNotice = new Notice({
            title: req.body.title,
            description: req.body.description,
            branch: req.body.branch,
            year: req.body.year,
            type: req.body.type,
            fileUrl: fileUrl,
        });

        await newNotice.save();
        res.status(201).json({ message: 'Notice posted successfully', notice: newNotice });
    } catch (err) {
        console.error('Backend error posting notice:', err);
        res.status(500).json({ error: 'Internal server error: ' + err.message });
    }
});

// Fetch Notices with filters
router.get('/', async (req, res) => {
    const { branch, year, type } = req.query;
    try {
        const query = {};
        if (branch) query.branch = branch;
        if (year) query.year = year;
        if (type) query.type = type;

        const notices = await Notice.find(query);
        res.status(200).json(notices);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete Notice
router.delete('/:id', async (req, res) => {
    try {
        await Notice.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Notice deleted successfully' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Update Notice
router.put('/:id', upload.single('file'), async (req, res) => {
    try {
        const updateData = {
            title: req.body.title,
            description: req.body.description,
            branch: req.body.branch,
            year: req.body.year,
            type: req.body.type,
        };

        if (req.file) {
            updateData.fileUrl = `/api/notices/uploads/${req.file.filename}`;
        }

        const updatedNotice = await Notice.findByIdAndUpdate(req.params.id, updateData, { new: true });
        
        if (!updatedNotice) {
            return res.status(404).json({ error: 'Notice not found' });
        }

        res.status(200).json({ message: 'Notice updated successfully', notice: updatedNotice });
    } catch (err) {
        console.error('Backend error updating notice:', err);
        res.status(500).json({ error: 'Internal server error: ' + err.message });
    }
});

// Download file
router.get('/download/:filename', (req, res) => {
    const filePath = path.join(__dirname, '../uploads', req.params.filename);
    res.download(filePath, (err) => {
        if (err) {
            res.status(404).json({ error: 'File not found' });
        }
    });
});

module.exports = router;

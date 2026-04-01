import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import './FacultyDashboard.css';

const FacultyDashboard = () => {
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('postNotice');
    const [notices, setNotices] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [newNotice, setNewNotice] = useState({
        title: '',
        description: '',
        branch: [],
        year: [],
        type: [],
        file: null,
        date: new Date().toLocaleDateString('en-GB'),  // Automatically set current date
    });
    const [loading, setLoading] = useState(true);

    // Fetch notices from the backend
    const fetchNotices = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/notices');
            setNotices(response.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching notices:', err);
        }
    };

    // Call fetchNotices when the component mounts
    useEffect(() => {
        fetchNotices();
    }, []);

    // Handle checkbox state changes for branch, year, type
    const handleCheckboxChange = (field, value) => {
        setNewNotice((prevNotice) => {
            const updatedValues = prevNotice[field].includes(value)
                ? prevNotice[field].filter((item) => item !== value)
                : [...prevNotice[field], value];
            return { ...prevNotice, [field]: updatedValues };
        });
    };

    // Handle post notice submission
    const handlePostNotice = async () => {
        if (!newNotice.title.trim() || !newNotice.description.trim()) {
            alert('Please fill in both title and description.');
            return;
        }
        if (newNotice.branch.length === 0 || newNotice.year.length === 0 || newNotice.type.length === 0) {
            alert('Please select at least one branch, year, and type.');
            return;
        }

        const formData = new FormData();
        formData.append('title', newNotice.title.trim());
        formData.append('description', newNotice.description.trim());
        formData.append('branch', newNotice.branch.join(', '));
        formData.append('year', newNotice.year.join(', '));
        formData.append('type', newNotice.type.join(', '));
        
        if (newNotice.file) {
            formData.append('file', newNotice.file);
        }

        try {
            if (isEditing) {
                await axios.put(`http://localhost:5001/api/notices/${editId}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                alert('Notice updated successfully!');
            } else {
                await axios.post('http://localhost:5001/api/notices', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                alert('Notice posted successfully!');
            }

            fetchNotices(); // Refresh notices list
            resetForm();
        } catch (err) {
            console.error('Error saving notice:', err);
            alert('Error saving notice: ' + (err.response?.data?.error || err.message));
        }
    };

    const resetForm = () => {
        setNewNotice({
            title: '',
            description: '',
            branch: [],
            year: [],
            type: [],
            file: null,
            date: new Date().toLocaleDateString('en-GB'),
        });
        setIsEditing(false);
        setEditId(null);
        setActiveSection('existingNotices'); // Switch view after save
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) fileInput.value = '';
    };

    // Handle editing a notice
    const handleEditNotice = (notice) => {
        setNewNotice({
            title: notice.title,
            description: notice.description,
            branch: notice.branch.split(', '),
            year: notice.year.split(', '),
            type: notice.type.split(', '),
            file: null, // Don't pre-fill file
            date: formatDate(notice.datePosted || notice.createdAt),
        });
        setIsEditing(true);
        setEditId(notice._id);
        setActiveSection('postNotice'); // Switch to form view
    };

    // Handle deleting a notice
    const handleDeleteNotice = async (id) => {
        if (window.confirm('Are you sure you want to delete this notice?')) {
            try {
                await axios.delete(`http://localhost:5001/api/notices/${id}`);
                fetchNotices(); // Refresh notices list after deletion
            } catch (err) {
                console.error('Error deleting notice:', err);
            }
        }
    };

    // Function to download a file associated with a notice
    const downloadFile = (fileUrl) => {
        const filename = fileUrl.split('/').pop();
        window.location.href = `http://localhost:5001/api/notices/download/${filename}`;
    };

    // Define available branches, years, and types
    const branches = ['CSBS'];
    const years = ['1', '2', '3', '4', 'All'];
    const types = [
        'Timetable',
        'Research Papers',
        'Placements',
        'Scholarships',
        'Sports',
        'VTU Circulars',
        'Others',
    ];

    // Function to format date in dd/mm/yyyy format
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        // Check if the date is valid
        if (isNaN(date.getTime())) {
            return 'Invalid Date'; // If it's not a valid date
        }
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    return (
        <div className="dashboard-container">
            {/* Left Side Navigation */}
            <div className="sidebar">
                <h2>HOD Dashboard</h2>
                <button
                    className={activeSection === 'postNotice' ? 'active' : ''}
                    onClick={() => setActiveSection('postNotice')}
                >
                    Post Notice
                </button>
                <button
                    className={activeSection === 'existingNotices' ? 'active' : ''}
                    onClick={() => setActiveSection('existingNotices')}
                >
                    Existing Notices
                </button>
                <button
                    className="back-button"
                    onClick={() => navigate('/')}
                >
                    <FaArrowLeft style={{ marginRight: '8px' }} /> Back to Home
                </button>
            </div>

            {/* Right Side Content */}
            <div className="main-content">
                {activeSection === 'postNotice' && (
                    <div className="post-notice-form">
                        <h1>Post Notice</h1>
                        <div className="form-group">
                            <input
                                type="text"
                                placeholder="Title (Optional)"
                                value={newNotice.title}
                                onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <textarea
                                placeholder="Description (Optional)"
                                value={newNotice.description}
                                onChange={(e) => setNewNotice({ ...newNotice, description: e.target.value })}
                            />
                        </div>
                        <div className="selection-grid">
                            <div className="selection-card">
                                <h4>Branch</h4>
                                <div className="checkbox-group">
                                    {branches.map((branch) => (
                                        <label key={branch}>
                                            <input
                                                type="checkbox"
                                                value={branch}
                                                checked={newNotice.branch.includes(branch)}
                                                onChange={() => handleCheckboxChange('branch', branch)}
                                            />
                                            {branch}
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="selection-card">
                                <h4>Year</h4>
                                <div className="checkbox-group">
                                    {years.map((year) => (
                                        <label key={year}>
                                            <input
                                                type="checkbox"
                                                value={year}
                                                checked={newNotice.year.includes(year)}
                                                onChange={() => handleCheckboxChange('year', year)}
                                            />
                                            {year}
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="selection-card">
                                <h4>Type</h4>
                                <div className="checkbox-group">
                                    {types.map((type) => (
                                        <label key={type}>
                                            <input
                                                type="checkbox"
                                                value={type}
                                                checked={newNotice.type.includes(type)}
                                                onChange={() => handleCheckboxChange('type', type)}
                                            />
                                            {type}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="form-group">
                            <h4>Date</h4>
                            <div
                                style={{
                                    marginBottom: '10px',
                                    padding: '10px',
                                    background: '#f0f2f5',
                                    borderRadius: '12px',
                                    border: '1px solid #ddd'
                                }}
                            >
                                {newNotice.date}
                            </div>
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Attachment:</label>
                            <input
                                type="file"
                                onChange={(e) => setNewNotice({ ...newNotice, file: e.target.files[0] })}
                                style={{ marginBottom: '10px' }}
                            />
                        </div>
                        <button className="submit-button" onClick={handlePostNotice}>Post Notice</button>
                    </div>
                )}

                {activeSection === 'existingNotices' && (
                    <div className="existing-notices">
                        <h1>Existing Notices</h1>
                        {loading ? (
                            <p>Loading...</p>
                        ) : (
                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Sl. No.</th>
                                            <th>Title</th>
                                            <th>Description</th>
                                            <th>Branch</th>
                                            <th>Year</th>
                                            <th>Type</th>
                                            <th>Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {notices.map((notice, index) => (
                                            <tr key={notice._id}>
                                                <td>{index + 1}</td>
                                                <td>{notice.title || '-'}</td>
                                                <td>{notice.description || '-'}</td>
                                                <td>{notice.branch}</td>
                                                <td>{notice.year}</td>
                                                <td>{notice.type}</td>
                                                <td>{formatDate(notice.datePosted || notice.createdAt)}</td>
                                                <td className="actions">
                                                    <button className="edit-btn" onClick={() => handleEditNotice(notice)}>Edit</button>
                                                    <button className="delete-btn" onClick={() => handleDeleteNotice(notice._id)}>Delete</button>
                                                    {notice.fileUrl && (
                                                        <button className="download-btn" onClick={() => downloadFile(notice.fileUrl)}>Download</button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FacultyDashboard;
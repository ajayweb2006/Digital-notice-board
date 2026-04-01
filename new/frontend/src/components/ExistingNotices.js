import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ExistingNotices = () => {
    const [notices, setNotices] = useState([]);

    const fetchNotices = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/notices');
            setNotices(response.data);
        } catch (err) {
            console.error('Error fetching notices:', err);
        }
    };

    useEffect(() => {
        fetchNotices();
    }, []);

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:5001/api/notices/${id}`);
            fetchNotices(); // Fetch the updated list of notices
        } catch (err) {
            console.error('Error deleting notice:', err);
        }
    };

    const handleEdit = (id) => {
        // Handle edit functionality here (e.g., redirect to an edit page or show an edit form)
        console.log(`Edit notice with ID: ${id}`);
    };

    return (
        <div className="container">
            <h1>Existing Notices</h1>
            <table border="1">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Branch</th>
                        <th>Year</th>
                        <th>Type</th>
                        <th>File</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {notices.map((notice) => (
                        <tr key={notice._id}>
                            <td>{notice.title || '-'}</td>
                            <td>{notice.description || '-'}</td>
                            <td>{Array.isArray(notice.branch) ? notice.branch.join(', ') : notice.branch}</td>
                            <td>{Array.isArray(notice.year) ? notice.year.join(', ') : notice.year}</td>
                            <td>{Array.isArray(notice.type) ? notice.type.join(', ') : notice.type}</td>
                            <td>{notice.file ? 'File Attached' : '-'}</td>
                            <td>
                                <button onClick={() => handleEdit(notice._id)}>Edit</button>
                                <button onClick={() => handleDelete(notice._id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ExistingNotices;

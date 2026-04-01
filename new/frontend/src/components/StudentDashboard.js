import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import './StudentDashboard.css';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [allNotices, setAllNotices] = useState([]);
    const [filteredNotices, setFilteredNotices] = useState([]);
    const [archivedNotices, setArchivedNotices] = useState([]);
    const [filteredArchived, setFilteredArchived] = useState([]);
    const [filter, setFilter] = useState({ branch: 'ALL', year: 'ALL', type: 'ALL' });
    const [view, setView] = useState('notices'); // 'notices' or 'archives'
    const [loading, setLoading] = useState(true);

    // Fetch all notices
    const fetchNotices = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/notices');
            const currentTime = new Date();
            const activeNotices = [];
            const archived = [];

            response.data.forEach((notice) => {
                // Use datePosted from schema, fallback to current date if missing
                const noticeTime = new Date(notice.datePosted || notice.createdAt || new Date());
                const differenceInDays = (currentTime - noticeTime) / (1000 * 60 * 60 * 24);
                
                // If notice is marked as archived in DB OR is older than 1 day
                if (notice.archived || differenceInDays > 1) {
                    archived.push(notice);
                } else {
                    activeNotices.push(notice);
                }
            });

            setAllNotices(activeNotices);
            setFilteredNotices(activeNotices);
            setArchivedNotices(archived);
            setFilteredArchived(archived);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching notices:', error);
        }
    };

    useEffect(() => {
        fetchNotices();
    }, []);

    // Apply filters to the notices
    const applyFilters = () => {
        const { branch, year, type } = filter;

        const filterLogic = (notice) => {
            const matchesBranch = branch === 'ALL' || notice.branch.includes(branch);
            const matchesYear = year === 'ALL' || notice.year.toString() === year;
            const matchesType = type === 'ALL' || notice.type === type;
            return matchesBranch && matchesYear && matchesType;
        };

        setFilteredNotices(allNotices.filter(filterLogic));
        setFilteredArchived(archivedNotices.filter(filterLogic));
    };

    const cleanValue = (value) => {
        if (Array.isArray(value)) {
            return value.join(', ');
        }
        if (typeof value === 'object' && value !== null) {
            return Object.values(value).join(', ');
        }
        return value || '';
    };

    // Download file handler
    const downloadFile = (fileUrl) => {
        // Assuming fileUrl is a full URL, split the file name and trigger download
        const filename = fileUrl.split('/').pop();
        window.location.href = `http://localhost:5001/api/notices/download/${filename}`;
    };

    return (
        <div className="dashboard-container">
            {/* Sidebar */}
            <div className="sidebar">
                <h2> Student Dashboard</h2>
                <ul>
                    <li
                        className={view === 'notices' ? 'active' : ''}
                        onClick={() => setView('notices')}
                    >
                        Notices
                    </li>
                    <li
                        className={view === 'archives' ? 'active' : ''}
                        onClick={() => setView('archives')}
                    >
                        Archives
                    </li>
                    <li
                        className="back-item"
                        onClick={() => navigate('/')}
                        style={{ marginTop: 'auto', backgroundColor: '#e67e22', color: 'white' }}
                    >
                        <FaArrowLeft style={{ marginRight: '8px' }} /> Back to Home
                    </li>
                </ul>
            </div>

            {/* Main Content */}
            <div className="main-content">
                {view === 'notices' && (
                    <div>
                        <h1>Notices</h1>

                        {/* Filter Section */}
                        <div className="filters">
                            <select
                                onChange={(e) => setFilter({ ...filter, branch: e.target.value })}
                                value={filter.branch}
                            ><option value='ALL'> Branch</option>
                                 <option value="CSBS">CSBS</option> {/* Only CSBS branch */}
                            </select>

                            <select
                                onChange={(e) => setFilter({ ...filter, year: e.target.value })}
                                value={filter.year}
                            >
                                <option value="ALL">All Years</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                            </select>

                            <select
                                onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                                value={filter.type}
                            >
                                <option value="ALL">All Types</option>
                                <option value="Timetable">Timetable</option>
                                <option value="Research Papers">Research Papers</option>
                                <option value="VTU Circulars">VTU Circulars</option>
                                <option value="Placements">Placements</option>
                                <option value="Sports">Sports</option>
                                <option value="Scholarships">Scholarships</option>
                                <option value="Others">Others</option>
                            </select>

                            <button onClick={applyFilters}>Apply Filters</button>
                        </div>

                        {/* Active Notices */}
                        {loading ? (
                            <p>Loading...</p>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Sl No.</th>
                                        <th>Title</th>
                                        <th>Description</th>
                                        <th>Branch</th>
                                        <th>Year</th>
                                        <th>Type</th>
                                        <th>File</th> {/* New column for file download */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredNotices.map((notice, index) => (
                                        <tr key={notice._id}>
                                            <td>{index + 1}</td>
                                            <td>{notice.title}</td>
                                            <td>{notice.description}</td>
                                            <td>{cleanValue(notice.branch)}</td>
                                            <td>{cleanValue(notice.year)}</td>
                                            <td>{cleanValue(notice.type)}</td>
                                            <td>
                                                {/* File download button */}
                                                {notice.fileUrl ? (
                                                    <button onClick={() => downloadFile(notice.fileUrl)}>
                                                        Download
                                                    </button>
                                                ) : (
                                                    'No file available'
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {view === 'archives' && (
                    <div>
                        <h1>Archives</h1>

                        {/* Filter Section for Archives */}
                        <div className="filters">
                            <select
                                onChange={(e) => setFilter({ ...filter, branch: e.target.value })}
                                value={filter.branch}
                            >
                                <option value='ALL'> Branch</option>
                                <option value="CSBS">CSBS</option>
                            </select>

                            <select
                                onChange={(e) => setFilter({ ...filter, year: e.target.value })}
                                value={filter.year}
                            >
                                <option value="ALL">All Years</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                            </select>

                            <select
                                onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                                value={filter.type}
                            >
                                <option value="ALL">All Types</option>
                                <option value="Timetable">Timetable</option>
                                <option value="Research Papers">Research Papers</option>
                                <option value="VTU Circulars">VTU Circulars</option>
                                <option value="Placements">Placements</option>
                                <option value="Sports">Sports</option>
                                <option value="Scholarships">Scholarships</option>
                                <option value="Others">Others</option>
                            </select>

                            <button onClick={applyFilters}>Apply Filters</button>
                        </div>

                        {loading ? (
                            <p>Loading...</p>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Sl No.</th>
                                        <th>Title</th>
                                        <th>Description</th>
                                        <th>Branch</th>
                                        <th>Year</th>
                                        <th>Type</th>
                                        <th>File</th> {/* New column for file download */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredArchived.map((notice, index) => (
                                        <tr key={notice._id}>
                                            <td>{index + 1}</td>
                                            <td>{notice.title}</td>
                                            <td>{notice.description}</td>
                                            <td>{cleanValue(notice.branch)}</td>
                                            <td>{cleanValue(notice.year)}</td>
                                            <td>{cleanValue(notice.type)}</td>
                                            <td>
                                                {/* File download button */}
                                                {notice.fileUrl ? (
                                                    <button onClick={() => downloadFile(notice.fileUrl)}>
                                                        Download
                                                    </button>
                                                ) : (
                                                    'No file available'
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;

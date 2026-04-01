// components/Navbar.js
import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
    return (
        <nav style={{ padding: '10px', background: '#333', color: 'white' }}>
            <ul style={{ display: 'flex', listStyle: 'none', margin: 0, padding: 0 }}>
                <li style={{ margin: '0 15px' }}>
                    <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Home</Link>
                </li>
                <li style={{ margin: '0 15px' }}>
                    <Link to="/faculty-login" style={{ color: 'white', textDecoration: 'none' }}>Faculty Login</Link>
                </li>
                <li style={{ margin: '0 15px' }}>
                    <Link to="/faculty-signup" style={{ color: 'white', textDecoration: 'none' }}>Faculty Signup</Link>
                </li>
                <li style={{ margin: '0 15px' }}>
                    <Link to="/faculty-dashboard" style={{ color: 'white', textDecoration: 'none' }}>Faculty Dashboard</Link>
                </li>
                <li style={{ margin: '0 15px' }}>
                    <Link to="/admin-dashboard" style={{ color: 'white', textDecoration: 'none' }}>Admin Dashboard</Link>
                </li>
                <li style={{ margin: '0 15px' }}>
                    <Link to="/student-dashboard" style={{ color: 'white', textDecoration: 'none' }}>Student Dashboard</Link>
                </li>
            </ul>
        </nav>
    );
};

export default Navbar;

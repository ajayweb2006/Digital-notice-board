import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './components/HomePage';
import FacultySignupLogin from './components/FacultySignupLogin';
import FacultyDashboard from './components/FacultyDashboard';
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';
import Navbar from './components/Navbar';
const App = () => {
    return (
        <Router>

            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path ="/navbar" element={<Navbar/>}/>
                <Route path="/faculty-login" element={<FacultySignupLogin isLogin={true} />} />
                <Route path="/faculty-signup" element={<FacultySignupLogin isLogin={false} />} />
                <Route path="/faculty-dashboard" element={<FacultyDashboard />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/student-dashboard" element={<StudentDashboard />} />
            </Routes>
        </Router>
            );
};

export default App;

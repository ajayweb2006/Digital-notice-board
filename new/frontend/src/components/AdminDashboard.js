import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { Pie } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import "./AdminDashboard.css";

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("notices");
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pieChartData, setPieChartData] = useState(null);
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editNoticeData, setEditNoticeData] = useState({
    title: "",
    description: "",
    branch: "",
    year: "",
    type: "",
  });
  const [editId, setEditId] = useState(null);

  // Delete a notice with confirmation
  const deleteNotice = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this notice?");
    if (confirmDelete) {
      try {
        await axios.delete(`http://localhost:5001/api/notices/${id}`);
        setNotices((prev) => prev.filter((notice) => notice._id !== id));
      } catch (error) {
        console.error("Error deleting notice:", error);
      }
    }
  };

  // Handle Edit Click
  const handleEditClick = (notice) => {
    setEditNoticeData({
      title: notice.title,
      description: notice.description,
      branch: notice.branch,
      year: notice.year,
      type: notice.type,
    });
    setEditId(notice._id);
    setIsEditing(true);
  };

  // Handle Update Notice
  const updateNotice = async () => {
    try {
      await axios.put(`http://localhost:5001/api/notices/${editId}`, editNoticeData);
      alert("Notice updated successfully!");
      setIsEditing(false);
      setEditId(null);
      fetchNotices();
    } catch (error) {
      console.error("Error updating notice:", error);
      alert("Error updating notice");
    }
  };

  // Generate pie chart data for Analysis
  const generatePieChartData = React.useCallback((noticesData) => {
    if (!Array.isArray(noticesData)) return;
    const branchCount = {};
    const yearCount = {};
    const typeCount = {};

    noticesData.forEach((notice) => {
      const branch = notice.branch || 'Unknown';
      const year = notice.year || 'Unknown';
      const type = notice.type || 'Unknown';
      branchCount[branch] = (branchCount[branch] || 0) + 1;
      yearCount[year] = (yearCount[year] || 0) + 1;
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    const chartOptions = {
      plugins: {
        datalabels: {
          color: "#333", // Dark color for better visibility on white chart backgrounds
          font: {
            size: 12,
            weight: "bold",
          },
          formatter: (value) => value,
        },
      },
      responsive: true,
      maintainAspectRatio: false,
    };

    setPieChartData({
      branch: {
        labels: Object.keys(branchCount),
        datasets: [
          {
            label: "Branch Distribution",
            data: Object.values(branchCount),
            backgroundColor: ["#36A2EB", "#4BC0C0", "#2a5298", "#1e3c72", "#0f3460"], // Blues & Teals
          },
        ],
      },
      year: {
        labels: Object.keys(yearCount),
        datasets: [
          {
            label: "Year Distribution",
            data: Object.values(yearCount),
            backgroundColor: ["#FF9F40", "#FFCE56", "#FF6384", "#ff4d4d", "#ffd700"], // Oranges & Reds
          },
        ],
      },
      type: {
        labels: Object.keys(typeCount),
        datasets: [
          {
            label: "Category Distribution",
            data: Object.values(typeCount),
            backgroundColor: ["#9966FF", "#8A2BE2", "#FF6384", "#4BC0C0", "#36A2EB"], // Purples & Mixed
          },
        ],
      },
      options: chartOptions,
    });
  }, []);

  // Fetch all notices from the API
  const fetchNotices = React.useCallback(async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/notices");
      setNotices(response.data);
      setLoading(false);
      generatePieChartData(response.data);
    } catch (error) {
      console.error("Error fetching notices:", error);
      setLoading(false);
    }
  }, [generatePieChartData]);

  useEffect(() => {
    fetchNotices();
  }, []);

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Admin Dashboard</h2>
        <button 
          className={activeTab === "notices" ? "active" : ""} 
          onClick={() => setActiveTab("notices")}
        >
          Notices
        </button>
        <button 
          className={activeTab === "analysis" ? "active" : ""} 
          onClick={() => setActiveTab("analysis")}
        >
          Analysis
        </button>
        <button className="back-button" onClick={() => navigate("/")}>
          <FaArrowLeft style={{ marginRight: "8px" }} /> Back to Home
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {activeTab === "notices" && (
          <>
            <h1>Notices</h1>
            {loading ? (
              <p>Loading...</p>
            ) : (
              <table className="notices-table">
                <thead>
                  <tr>
                    <th>Sl No.</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Branch</th>
                    <th>Year</th>
                    <th>Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(notices) && notices.map((notice, index) => (
                    <tr key={notice._id}>
                      <td>{index + 1}</td>
                      <td>{notice.title}</td>
                      <td>{notice.description}</td>
                      <td>{notice.branch}</td>
                      <td>{notice.year}</td>
                      <td>{notice.type}</td>
                      <td>
                        <button className="edit-button" onClick={() => handleEditClick(notice)}>Edit</button>
                        <button className="delete-button" onClick={() => deleteNotice(notice._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {isEditing && (
              <div className="edit-modal">
                <div className="edit-modal-content">
                  <h2>Edit Notice</h2>
                  <input 
                    type="text" 
                    value={editNoticeData.title} 
                    onChange={(e) => setEditNoticeData({...editNoticeData, title: e.target.value})} 
                    placeholder="Title"
                  />
                  <textarea 
                    value={editNoticeData.description} 
                    onChange={(e) => setEditNoticeData({...editNoticeData, description: e.target.value})} 
                    placeholder="Description"
                  />
                  <input 
                    type="text" 
                    value={editNoticeData.branch} 
                    onChange={(e) => setEditNoticeData({...editNoticeData, branch: e.target.value})} 
                    placeholder="Branch"
                  />
                  <input 
                    type="text" 
                    value={editNoticeData.year} 
                    onChange={(e) => setEditNoticeData({...editNoticeData, year: e.target.value})} 
                    placeholder="Year"
                  />
                  <input 
                    type="text" 
                    value={editNoticeData.type} 
                    onChange={(e) => setEditNoticeData({...editNoticeData, type: e.target.value})} 
                    placeholder="Type"
                  />
                  <div className="modal-buttons">
                    <button onClick={updateNotice}>Update</button>
                    <button onClick={() => setIsEditing(false)}>Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === "analysis" && pieChartData && (
          <>
            <h1>Analysis</h1>
            <div className="charts-container">
              <div className="chart">
                <h3>Branch Distribution</h3>
                <Pie data={pieChartData.branch} options={pieChartData.options} />
              </div>
              <div className="chart">
                <h3>Year Distribution</h3>
                <Pie data={pieChartData.year} options={pieChartData.options} />
              </div>
              <div className="chart">
                <h3>Category Distribution</h3>
                <Pie data={pieChartData.type} options={pieChartData.options} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { showToast } from '../utils/toast';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    todayAppointments: 0,
    upcomingAppointments: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchRecentAppointments();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/dashboard/stats');
      setStats(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };

  const fetchRecentAppointments = async () => {
    try {
      const response = await axios.get('/api/appointments');
      const sorted = response.data
        .filter(apt => apt.status === 'scheduled' && new Date(apt.date) >= new Date())
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 5);
      setRecentAppointments(sorted);
    } catch (error) {
      console.error('Error fetching recent appointments:', error);
    }
  };

  if (loading) {
    return <div className="card">Loading...</div>;
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{stats.totalPatients}</div>
          <div className="stat-label">Total Patients</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👨‍⚕️</div>
          <div className="stat-value">{stats.totalDoctors}</div>
          <div className="stat-label">Total Doctors</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{stats.totalAppointments}</div>
          <div className="stat-label">Total Appointments</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📆</div>
          <div className="stat-value">{stats.todayAppointments}</div>
          <div className="stat-label">Today's Appointments</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏰</div>
          <div className="stat-value">{stats.upcomingAppointments}</div>
          <div className="stat-label">Upcoming Appointments</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Upcoming Appointments</h2>
            <Link to="/appointments" className="btn btn-secondary">View All</Link>
          </div>
          {recentAppointments.length === 0 ? (
            <p>No upcoming appointments scheduled.</p>
          ) : (
            <div className="appointments-list">
              {recentAppointments.map(appointment => {
                const { date, time } = formatDateTime(appointment.date);
                return (
                  <div key={appointment.id} className="appointment-item">
                    <div className="appointment-info">
                      <div className="appointment-patient">{appointment.patientName}</div>
                      <div className="appointment-doctor">with {appointment.doctorName}</div>
                      <div className="appointment-datetime">
                        <span className="appointment-date">📅 {date}</span>
                        <span className="appointment-time">🕐 {time}</span>
                      </div>
                    </div>
                    <span className={`badge badge-${appointment.status === 'scheduled' ? 'info' : 'warning'}`}>
                      {appointment.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="card-title">Quick Actions</h2>
          <div className="quick-actions">
            <Link to="/patients" className="action-btn">
              <span className="action-icon">👥</span>
              <span>Add Patient</span>
            </Link>
            <Link to="/doctors" className="action-btn">
              <span className="action-icon">👨‍⚕️</span>
              <span>Add Doctor</span>
            </Link>
            <Link to="/appointments" className="action-btn">
              <span className="action-icon">📅</span>
              <span>Schedule Appointment</span>
            </Link>
            <Link to="/medical-records" className="action-btn">
              <span className="action-icon">📋</span>
              <span>Add Medical Record</span>
            </Link>
            <Link to="/ai-insights" className="action-btn">
              <span className="action-icon">🤖</span>
              <span>AI Insights</span>
            </Link>
            <Link to="/chatbot" className="action-btn">
              <span className="action-icon">💬</span>
              <span>AI Chatbot</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;



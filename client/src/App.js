import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Dashboard from './components/Dashboard';
import Patients from './components/Patients';
import Doctors from './components/Doctors';
import Appointments from './components/Appointments';
import MedicalRecords from './components/MedicalRecords';
import Chatbot from './components/Chatbot';
import AIInsights from './components/AIInsights';
import CalendarView from './components/CalendarView';
import Reports from './components/Reports';
import Billing from './components/Billing';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="nav-logo">🏥 Hospital Management</h1>
            <ul className="nav-menu">
              <li><Link to="/">Dashboard</Link></li>
              <li><Link to="/patients">Patients</Link></li>
              <li><Link to="/doctors">Doctors</Link></li>
              <li><Link to="/appointments">Appointments</Link></li>
              <li><Link to="/medical-records">Medical Records</Link></li>
              <li><Link to="/calendar">Calendar</Link></li>
              <li><Link to="/billing">Billing</Link></li>
              <li><Link to="/reports">Reports</Link></li>
              <li><Link to="/ai-insights">AI Insights</Link></li>
              <li><Link to="/chatbot">AI Chatbot</Link></li>
            </ul>
          </div>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/medical-records" element={<MedicalRecords />} />
            <Route path="/calendar" element={<CalendarView />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/ai-insights" element={<AIInsights />} />
            <Route path="/chatbot" element={<Chatbot />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;



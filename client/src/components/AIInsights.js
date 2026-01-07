import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AIInsights.css';

function AIInsights() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [riskScores, setRiskScores] = useState([]);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const [patientsRes, appointmentsRes, recordsRes] = await Promise.all([
        axios.get('/api/patients'),
        axios.get('/api/appointments'),
        axios.get('/api/medical-records')
      ]);

      const patients = patientsRes.data;
      const appointments = appointmentsRes.data;
      const records = recordsRes.data;

      // Calculate AI insights
      const calculatedInsights = calculateInsights(patients, appointments, records);
      setInsights(calculatedInsights);

      // Calculate patient risk scores
      const scores = calculateRiskScores(patients, records);
      setRiskScores(scores);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching insights:', error);
      setLoading(false);
    }
  };

  const calculateInsights = (patients, appointments, records) => {
    const today = new Date();
    const thisMonth = appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === today.getMonth() && aptDate.getFullYear() === today.getFullYear();
    });

    const upcoming = appointments.filter(apt => 
      apt.status === 'scheduled' && new Date(apt.date) >= today
    );

    const completed = appointments.filter(apt => apt.status === 'completed');
    const cancelled = appointments.filter(apt => apt.status === 'cancelled');

    // Common diagnoses
    const diagnoses = {};
    records.forEach(record => {
      if (record.diagnosis) {
        const diag = record.diagnosis.toLowerCase();
        diagnoses[diag] = (diagnoses[diag] || 0) + 1;
      }
    });

    const topDiagnoses = Object.entries(diagnoses)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Appointment trends
    const completionRate = appointments.length > 0 
      ? ((completed.length / appointments.length) * 100).toFixed(1)
      : 0;

    const cancellationRate = appointments.length > 0
      ? ((cancelled.length / appointments.length) * 100).toFixed(1)
      : 0;

    // Peak hours analysis
    const hourCounts = {};
    appointments.forEach(apt => {
      if (apt.date) {
        const hour = new Date(apt.date).getHours();
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      }
    });

    const peakHour = Object.entries(hourCounts)
      .sort((a, b) => b[1] - a[1])[0];

    return {
      totalPatients: patients.length,
      monthlyAppointments: thisMonth.length,
      upcomingAppointments: upcoming.length,
      completionRate,
      cancellationRate,
      topDiagnoses,
      peakHour: peakHour ? `${peakHour[0]}:00` : 'N/A',
      totalRecords: records.length
    };
  };

  const calculateRiskScores = (patients, records) => {
    return patients.map(patient => {
      const patientRecords = records.filter(r => r.patientId === patient.id);
      let riskScore = 0;
      let factors = [];

      // Age factor
      if (patient.dateOfBirth) {
        const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();
        if (age > 65) {
          riskScore += 20;
          factors.push('Advanced age');
        } else if (age > 50) {
          riskScore += 10;
          factors.push('Middle age');
        }
      }

      // Medical history factor
      if (patientRecords.length > 5) {
        riskScore += 15;
        factors.push('Multiple medical records');
      } else if (patientRecords.length > 2) {
        riskScore += 8;
        factors.push('Some medical history');
      }

      // Recent records
      const recentRecords = patientRecords.filter(r => {
        const recordDate = new Date(r.date);
        const daysDiff = (new Date() - recordDate) / (1000 * 60 * 60 * 24);
        return daysDiff < 90;
      });

      if (recentRecords.length > 0) {
        riskScore += 10;
        factors.push('Recent medical visits');
      }

      // Blood group factor (some blood groups have higher risk for certain conditions)
      if (patient.bloodGroup && ['O-', 'AB+'].includes(patient.bloodGroup)) {
        riskScore += 5;
        factors.push('Blood group consideration');
      }

      let riskLevel = 'Low';
      if (riskScore >= 30) riskLevel = 'High';
      else if (riskScore >= 15) riskLevel = 'Medium';

      return {
        patientId: patient.id,
        patientName: `${patient.firstName} ${patient.lastName}`,
        riskScore: Math.min(riskScore, 100),
        riskLevel,
        factors,
        recordCount: patientRecords.length
      };
    }).sort((a, b) => b.riskScore - a.riskScore).slice(0, 10);
  };

  if (loading) {
    return (
      <div className="card">
        <div className="loading-ai">Analyzing data with AI...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">AI Insights & Analytics</h1>

      <div className="insights-grid">
        <div className="insight-card">
          <div className="insight-icon">📊</div>
          <h3>Monthly Appointments</h3>
          <div className="insight-value">{insights.monthlyAppointments}</div>
          <p className="insight-desc">Appointments scheduled this month</p>
        </div>

        <div className="insight-card">
          <div className="insight-icon">✅</div>
          <h3>Completion Rate</h3>
          <div className="insight-value">{insights.completionRate}%</div>
          <p className="insight-desc">Appointments completed successfully</p>
        </div>

        <div className="insight-card">
          <div className="insight-icon">⏰</div>
          <h3>Peak Hour</h3>
          <div className="insight-value">{insights.peakHour}</div>
          <p className="insight-desc">Most popular appointment time</p>
        </div>

        <div className="insight-card">
          <div className="insight-icon">📋</div>
          <h3>Total Records</h3>
          <div className="insight-value">{insights.totalRecords}</div>
          <p className="insight-desc">Medical records in system</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2 className="card-title">🔍 Top Diagnoses</h2>
          {insights.topDiagnoses.length > 0 ? (
            <div className="diagnoses-list">
              {insights.topDiagnoses.map(([diagnosis, count], index) => (
                <div key={index} className="diagnosis-item">
                  <span className="diagnosis-rank">#{index + 1}</span>
                  <span className="diagnosis-name">{diagnosis}</span>
                  <span className="diagnosis-count">{count} case(s)</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No diagnosis data available yet.</p>
          )}
        </div>

        <div className="card">
          <h2 className="card-title">⚠️ Patient Risk Assessment</h2>
          <p className="card-subtitle">AI-powered risk scoring based on medical history and demographics</p>
          {riskScores.length > 0 ? (
            <div className="risk-scores">
              {riskScores.map((risk, index) => (
                <div key={risk.patientId} className="risk-item">
                  <div className="risk-header">
                    <span className="risk-patient">{risk.patientName}</span>
                    <span className={`risk-badge risk-${risk.riskLevel.toLowerCase()}`}>
                      {risk.riskLevel} Risk
                    </span>
                  </div>
                  <div className="risk-score-bar">
                    <div 
                      className={`risk-score-fill risk-${risk.riskLevel.toLowerCase()}`}
                      style={{ width: `${risk.riskScore}%` }}
                    ></div>
                  </div>
                  <div className="risk-factors">
                    <strong>Score: {risk.riskScore}/100</strong>
                    {risk.factors.length > 0 && (
                      <span className="risk-factors-list">
                        • {risk.factors.join(' • ')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No risk assessment data available.</p>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">🤖 AI Recommendations</h2>
        <div className="recommendations">
          {insights.cancellationRate > 20 && (
            <div className="recommendation-item warning">
              <strong>⚠️ High Cancellation Rate:</strong> {insights.cancellationRate}% of appointments are being cancelled. 
              Consider implementing reminder notifications or flexible rescheduling options.
            </div>
          )}
          {insights.upcomingAppointments > 10 && (
            <div className="recommendation-item info">
              <strong>📅 Upcoming Appointments:</strong> You have {insights.upcomingAppointments} upcoming appointments. 
              Ensure adequate staff coverage for these dates.
            </div>
          )}
          {insights.totalRecords < insights.totalPatients && (
            <div className="recommendation-item info">
              <strong>📋 Medical Records:</strong> Some patients don't have medical records yet. 
              Consider encouraging doctors to document patient visits.
            </div>
          )}
          {insights.completionRate > 80 && (
            <div className="recommendation-item success">
              <strong>✅ Excellent Completion Rate:</strong> {insights.completionRate}% completion rate shows good patient engagement!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AIInsights;



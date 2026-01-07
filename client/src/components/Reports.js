import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { showToast } from '../utils/toast';
import './Reports.css';

function Reports() {
  const [reportType, setReportType] = useState('patients');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });

  useEffect(() => {
    fetchData();
  }, [reportType]);

  const fetchData = async () => {
    try {
      setLoading(true);
      let response;
      
      switch (reportType) {
        case 'patients':
          response = await axios.get('/api/patients');
          break;
        case 'doctors':
          response = await axios.get('/api/doctors');
          break;
        case 'appointments':
          response = await axios.get('/api/appointments');
          break;
        case 'medical-records':
          response = await axios.get('/api/medical-records');
          break;
        default:
          response = { data: [] };
      }
      
      let filteredData = response.data;
      
      // Apply date filter if applicable
      if (dateRange.start && dateRange.end && (reportType === 'appointments' || reportType === 'medical-records')) {
        filteredData = filteredData.filter(item => {
          if (!item.date) return false;
          const itemDate = new Date(item.date).toISOString().split('T')[0];
          return itemDate >= dateRange.start && itemDate <= dateRange.end;
        });
      }
      
      setData(filteredData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      showToast('Error loading report data', 'error');
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (data.length === 0) {
      showToast('No data to export', 'warning');
      return;
    }

    let csvContent = '';
    const headers = Object.keys(data[0]);
    csvContent += headers.join(',') + '\n';

    data.forEach(item => {
      const values = headers.map(header => {
        const value = item[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvContent += values.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Report exported to CSV successfully', 'success');
  };

  const exportToPDF = () => {
    if (data.length === 0) {
      showToast('No data to export', 'warning');
      return;
    }

    // Create a simple HTML table for PDF
    let htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #667eea; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #667eea; color: white; }
            tr:nth-child(even) { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report</h1>
          <p>Generated on: ${new Date().toLocaleString()}</p>
          <p>Total Records: ${data.length}</p>
          <table>
    `;

    if (data.length > 0) {
      const headers = Object.keys(data[0]);
      htmlContent += '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
      
      data.forEach(item => {
        htmlContent += '<tr>' + headers.map(header => {
          const value = item[header];
          if (value === null || value === undefined) return '<td></td>';
          if (typeof value === 'object') return `<td>${JSON.stringify(value)}</td>`;
          return `<td>${String(value)}</td>`;
        }).join('') + '</tr>';
      });
    }

    htmlContent += `
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
    
    showToast('Report ready for printing/PDF', 'success');
  };

  const generateSummary = () => {
    const summary = {
      totalRecords: data.length,
      reportType: reportType.charAt(0).toUpperCase() + reportType.slice(1),
      generatedDate: new Date().toLocaleString()
    };

    if (reportType === 'appointments') {
      const statusCounts = {};
      data.forEach(apt => {
        statusCounts[apt.status] = (statusCounts[apt.status] || 0) + 1;
      });
      summary.statusBreakdown = statusCounts;
    }

    if (reportType === 'patients') {
      const genderCounts = {};
      data.forEach(patient => {
        const gender = patient.gender || 'Unknown';
        genderCounts[gender] = (genderCounts[gender] || 0) + 1;
      });
      summary.genderBreakdown = genderCounts;
    }

    return summary;
  };

  const summary = generateSummary();

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">📊 Reports & Analytics</h2>
          <div className="report-actions">
            <button className="btn btn-success" onClick={exportToCSV}>
              📥 Export CSV
            </button>
            <button className="btn btn-primary" onClick={exportToPDF}>
              📄 Export PDF
            </button>
          </div>
        </div>

        <div className="report-filters">
          <div className="form-group">
            <label>Report Type</label>
            <select
              className="form-control"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="patients">Patients Report</option>
              <option value="doctors">Doctors Report</option>
              <option value="appointments">Appointments Report</option>
              <option value="medical-records">Medical Records Report</option>
            </select>
          </div>

          {(reportType === 'appointments' || reportType === 'medical-records') && (
            <>
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                />
              </div>
              <button className="btn btn-secondary" onClick={fetchData}>
                Apply Filters
              </button>
            </>
          )}
        </div>

        <div className="report-summary">
          <h3>Summary</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="summary-label">Total Records</span>
              <span className="summary-value">{summary.totalRecords}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Report Type</span>
              <span className="summary-value">{summary.reportType}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Generated</span>
              <span className="summary-value">{summary.generatedDate}</span>
            </div>
          </div>
          {summary.statusBreakdown && (
            <div className="summary-breakdown">
              <h4>Status Breakdown</h4>
              {Object.entries(summary.statusBreakdown).map(([status, count]) => (
                <div key={status} className="breakdown-item">
                  <span>{status}:</span>
                  <span>{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Report Data ({data.length} records)</h3>
        {loading ? (
          <div className="loading">Loading report data...</div>
        ) : data.length === 0 ? (
          <p>No data available for this report.</p>
        ) : (
          <div className="report-table-container">
            <table className="report-table">
              <thead>
                <tr>
                  {Object.keys(data[0]).map(key => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.slice(0, 100).map((item, index) => (
                  <tr key={index}>
                    {Object.values(item).map((value, idx) => (
                      <td key={idx}>
                        {value === null || value === undefined ? '-' : 
                         typeof value === 'object' ? JSON.stringify(value) : 
                         String(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {data.length > 100 && (
              <p className="table-note">Showing first 100 of {data.length} records. Export to see all data.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;



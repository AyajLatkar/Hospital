import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { showToast } from '../utils/toast';
import './MedicalRecords.css';

function MedicalRecords() {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    diagnosis: '',
    treatment: '',
    prescription: '',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchRecords();
    fetchPatients();
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = records.filter(record => {
        const searchLower = searchTerm.toLowerCase();
        return (
          record.patientName?.toLowerCase().includes(searchLower) ||
          record.doctorName?.toLowerCase().includes(searchLower) ||
          record.diagnosis?.toLowerCase().includes(searchLower) ||
          record.treatment?.toLowerCase().includes(searchLower)
        );
      });
      setFilteredRecords(filtered);
    } else {
      setFilteredRecords(records);
    }
  }, [searchTerm, records]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/medical-records');
      setRecords(response.data);
      setFilteredRecords(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching medical records:', error);
      showToast('Error loading medical records', 'error');
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await axios.get('/api/patients');
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('/api/doctors');
      setDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/medical-records', formData);
      setShowModal(false);
      setFormData({
        patientId: '',
        doctorId: '',
        diagnosis: '',
        treatment: '',
        prescription: '',
        notes: '',
        date: new Date().toISOString().split('T')[0]
      });
      showToast('Medical record added successfully', 'success');
      fetchRecords();
    } catch (error) {
      console.error('Error saving medical record:', error);
      showToast('Error saving medical record. Please try again.', 'error');
    }
  };

  const openModal = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      diagnosis: '',
      treatment: '',
      prescription: '',
      notes: '',
      date: new Date().toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Medical Records</h2>
          <button className="btn btn-primary" onClick={openModal}>
            + Add Medical Record
          </button>
        </div>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search records by patient, doctor, diagnosis, or treatment..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <span className="search-results">
              {filteredRecords.length} result{filteredRecords.length !== 1 ? 's' : ''} found
            </span>
          )}
        </div>

        {loading ? (
          <div className="loading">Loading medical records...</div>
        ) : filteredRecords.length === 0 ? (
          <p>{searchTerm ? 'No medical records found matching your search.' : 'No medical records found. Add a new record to get started.'}</p>
        ) : (
          <div className="records-container">
            {filteredRecords.map(record => (
              <div key={record.id} className="record-card">
                <div className="record-header">
                  <div>
                    <h3>{record.patientName || 'Unknown Patient'}</h3>
                    <p className="record-doctor">by {record.doctorName || 'Unknown Doctor'}</p>
                  </div>
                  <span className="record-date">
                    {record.date ? new Date(record.date).toLocaleDateString() : '-'}
                  </span>
                </div>
                <div className="record-content">
                  <div className="record-section">
                    <strong>Diagnosis:</strong>
                    <p>{record.diagnosis || '-'}</p>
                  </div>
                  {record.treatment && (
                    <div className="record-section">
                      <strong>Treatment:</strong>
                      <p>{record.treatment}</p>
                    </div>
                  )}
                  {record.prescription && (
                    <div className="record-section">
                      <strong>Prescription:</strong>
                      <p>{record.prescription}</p>
                    </div>
                  )}
                  {record.notes && (
                    <div className="record-section">
                      <strong>Notes:</strong>
                      <p>{record.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Medical Record</h2>
              <span className="close" onClick={closeModal}>&times;</span>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Patient *</label>
                  <select
                    name="patientId"
                    value={formData.patientId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map(patient => (
                      <option key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Doctor *</label>
                  <select
                    name="doctorId"
                    value={formData.doctorId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map(doctor => (
                      <option key={doctor.id} value={doctor.id}>
                        Dr. {doctor.firstName} {doctor.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Diagnosis *</label>
                <textarea
                  name="diagnosis"
                  value={formData.diagnosis}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter diagnosis"
                />
              </div>
              <div className="form-group">
                <label>Treatment</label>
                <textarea
                  name="treatment"
                  value={formData.treatment}
                  onChange={handleInputChange}
                  placeholder="Enter treatment details"
                />
              </div>
              <div className="form-group">
                <label>Prescription</label>
                <textarea
                  name="prescription"
                  value={formData.prescription}
                  onChange={handleInputChange}
                  placeholder="Enter prescription details"
                />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Additional notes"
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MedicalRecords;



import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { showToast } from '../utils/toast';
import './Billing.css';

function Billing() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBill, setEditingBill] = useState(null);
  const [formData, setFormData] = useState({
    patientId: '',
    amount: '',
    description: '',
    status: 'pending',
    dueDate: '',
    paymentMethod: ''
  });

  useEffect(() => {
    fetchBills();
    fetchPatients();
  }, []);

  const fetchBills = async () => {
    try {
      const response = await axios.get('/api/bills');
      setBills(response.data);
    } catch (error) {
      console.error('Error fetching bills:', error);
      setBills([]);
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

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBill) {
        await axios.put(`/api/bills/${editingBill.id}`, formData);
        showToast('Bill updated successfully', 'success');
      } else {
        await axios.post('/api/bills', formData);
        showToast('Bill created successfully', 'success');
      }
      setShowModal(false);
      setEditingBill(null);
      setFormData({
        patientId: '',
        amount: '',
        description: '',
        status: 'pending',
        dueDate: '',
        paymentMethod: ''
      });
      fetchBills();
    } catch (error) {
      console.error('Error saving bill:', error);
      showToast('Error saving bill. Please try again.', 'error');
    }
  };

  const handleEdit = (bill) => {
    setEditingBill(bill);
    setFormData(bill);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      try {
        await axios.delete(`/api/bills/${id}`);
        showToast('Bill deleted successfully', 'success');
        fetchBills();
      } catch (error) {
        console.error('Error deleting bill:', error);
        showToast('Error deleting bill. Please try again.', 'error');
      }
    }
  };

  const markAsPaid = async (id) => {
    try {
      await axios.put(`/api/bills/${id}`, { status: 'paid', paymentDate: new Date().toISOString() });
      showToast('Bill marked as paid', 'success');
      fetchBills();
    } catch (error) {
      console.error('Error updating bill:', error);
      showToast('Error updating bill', 'error');
    }
  };

  const getPatientName = (patientId) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown';
  };

  const totalAmount = bills.reduce((sum, bill) => sum + (parseFloat(bill.amount) || 0), 0);
  const paidAmount = bills.filter(b => b.status === 'paid').reduce((sum, bill) => sum + (parseFloat(bill.amount) || 0), 0);
  const pendingAmount = bills.filter(b => b.status === 'pending').reduce((sum, bill) => sum + (parseFloat(bill.amount) || 0), 0);

  return (
    <div>
      <div className="billing-stats">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-value">${totalAmount.toFixed(2)}</div>
          <div className="stat-label">Total Billing</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value">${paidAmount.toFixed(2)}</div>
          <div className="stat-label">Paid</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-value">${pendingAmount.toFixed(2)}</div>
          <div className="stat-label">Pending</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">💳 Billing & Payments</h2>
          <button className="btn btn-primary" onClick={() => { setEditingBill(null); setFormData({ patientId: '', amount: '', description: '', status: 'pending', dueDate: '', paymentMethod: '' }); setShowModal(true); }}>
            + Create Bill
          </button>
        </div>

        {bills.length === 0 ? (
          <p>No bills found. Create a new bill to get started.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Payment Method</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.map(bill => (
                <tr key={bill.id}>
                  <td>{getPatientName(bill.patientId)}</td>
                  <td>${parseFloat(bill.amount || 0).toFixed(2)}</td>
                  <td>{bill.description || '-'}</td>
                  <td>
                    <span className={`badge ${bill.status === 'paid' ? 'badge-success' : bill.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                      {bill.status}
                    </span>
                  </td>
                  <td>{bill.dueDate ? new Date(bill.dueDate).toLocaleDateString() : '-'}</td>
                  <td>{bill.paymentMethod || '-'}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => handleEdit(bill)} style={{ marginRight: '0.5rem' }}>
                      Edit
                    </button>
                    {bill.status !== 'paid' && (
                      <button className="btn btn-success" onClick={() => markAsPaid(bill.id)} style={{ marginRight: '0.5rem' }}>
                        Mark Paid
                      </button>
                    )}
                    <button className="btn btn-danger" onClick={() => handleDelete(bill.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingBill ? 'Edit Bill' : 'Create New Bill'}</h2>
              <span className="close" onClick={() => setShowModal(false)}>&times;</span>
            </div>
            <form onSubmit={handleSubmit}>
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
              <div className="form-row">
                <div className="form-group">
                  <label>Amount ($) *</label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Bill description (e.g., Consultation fee, Treatment charges)"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Method</option>
                    <option value="Cash">Cash</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Insurance">Insurance</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingBill ? 'Update' : 'Create'} Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Billing;



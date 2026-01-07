import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { showToast } from '../utils/toast';
import './CalendarView.css';

function CalendarView() {
  const [appointments, setAppointments] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/appointments');
      setAppointments(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      showToast('Error loading appointments', 'error');
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getAppointmentsForDate = (date) => {
    if (!date) return [];
    const dateStr = date.toISOString().split('T')[0];
    return appointments.filter(apt => {
      if (!apt.date) return false;
      const aptDate = new Date(apt.date).toISOString().split('T')[0];
      return aptDate === dateStr;
    });
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const days = getDaysInMonth(currentDate);
  const selectedAppointments = selectedDate ? getAppointmentsForDate(selectedDate) : [];

  const getStatusColor = (status) => {
    const colors = {
      scheduled: '#3498db',
      completed: '#27ae60',
      cancelled: '#e74c3c',
      rescheduled: '#f39c12'
    };
    return colors[status] || '#95a5a6';
  };

  if (loading) {
    return <div className="card">Loading calendar...</div>;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">📅 Appointment Calendar</h2>
          <div className="calendar-controls">
            <button className="btn btn-secondary" onClick={previousMonth}>← Prev</button>
            <button className="btn btn-secondary" onClick={goToToday}>Today</button>
            <button className="btn btn-secondary" onClick={nextMonth}>Next →</button>
          </div>
        </div>

        <div className="calendar-month-header">
          <h3>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h3>
        </div>

        <div className="calendar-grid">
          {weekDays.map(day => (
            <div key={day} className="calendar-weekday">{day}</div>
          ))}
          
          {days.map((day, index) => {
            const dayAppointments = day ? getAppointmentsForDate(day) : [];
            const isToday = day && day.toDateString() === new Date().toDateString();
            const isSelected = day && selectedDate && day.toDateString() === selectedDate.toDateString();

            return (
              <div
                key={index}
                className={`calendar-day ${!day ? 'empty' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                onClick={() => day && setSelectedDate(day)}
              >
                {day && (
                  <>
                    <div className="day-number">{day.getDate()}</div>
                    {dayAppointments.length > 0 && (
                      <div className="day-appointments">
                        {dayAppointments.slice(0, 3).map((apt, idx) => (
                          <div
                            key={apt.id}
                            className="appointment-dot"
                            style={{ backgroundColor: getStatusColor(apt.status) }}
                            title={`${apt.patientName} - ${apt.status}`}
                          />
                        ))}
                        {dayAppointments.length > 3 && (
                          <span className="more-appointments">+{dayAppointments.length - 3}</span>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="card">
          <h3 className="card-title">
            Appointments for {selectedDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h3>
          {selectedAppointments.length > 0 ? (
            <div className="selected-appointments">
              {selectedAppointments.map(apt => (
                <div key={apt.id} className="appointment-card">
                  <div className="appointment-time">
                    {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="appointment-details">
                    <div className="appointment-patient-name">{apt.patientName}</div>
                    <div className="appointment-doctor-name">with {apt.doctorName}</div>
                    {apt.reason && <div className="appointment-reason">{apt.reason}</div>}
                  </div>
                  <div className="appointment-status">
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(apt.status) }}
                    >
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No appointments scheduled for this date.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default CalendarView;



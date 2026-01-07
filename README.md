# Hospital Management System

A comprehensive hospital management system built with React and Node.js/Express. This system allows you to manage patients, doctors, appointments, and medical records efficiently.

## Features

### Core Features
- **Patient Management**: Add, edit, delete, and view patient information
- **Doctor Management**: Manage doctor profiles with specialization and department details
- **Appointment Scheduling**: Schedule and manage appointments between patients and doctors
- **Medical Records**: Maintain detailed medical records for patients
- **Dashboard**: View statistics and overview of the hospital operations

### Enhanced Features
- **🔍 Search & Filter**: Search functionality across all modules (Patients, Doctors, Appointments, Medical Records)
- **📊 Enhanced Dashboard**: View upcoming appointments and quick action buttons
- **🔔 Toast Notifications**: Beautiful toast notifications for user feedback
- **📱 Responsive Design**: Fully responsive design that works on all devices
- **⚡ Loading States**: Better loading indicators for improved UX
- **🎨 Modern UI**: Beautiful, modern interface with smooth animations
- **📋 Medical Records View**: Card-based layout for better readability of medical records
- **🔎 Status Filtering**: Filter appointments by status (scheduled, completed, cancelled, etc.)

## Tech Stack

- **Frontend**: React 18, React Router, Axios
- **Backend**: Node.js, Express.js
- **Data Storage**: JSON files (for simplicity, can be easily migrated to a database)

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Setup Instructions

1. **Install backend dependencies:**
   ```bash
   npm install
   ```

2. **Install frontend dependencies:**
   ```bash
   cd client
   npm install
   cd ..
   ```

   Or install all at once:
   ```bash
   npm run install-all
   ```

## Running the Application

### Development Mode

1. **Start the backend server:**
   ```bash
   npm start
   ```
   The backend will run on `http://localhost:5000`

2. **Start the frontend (in a new terminal):**
   ```bash
   cd client
   npm start
   ```
   The frontend will run on `http://localhost:3000`

### Production Mode

1. **Build the frontend:**
   ```bash
   cd client
   npm run build
   ```

2. **Start the backend server:**
   ```bash
   npm start
   ```

## Project Structure

```
hospital/
├── server/
│   ├── index.js          # Backend server and API routes
│   └── data/             # JSON data files (auto-created)
│       ├── patients.json
│       ├── doctors.json
│       ├── appointments.json
│       └── medicalRecords.json
├── client/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js
│   │   │   ├── Patients.js
│   │   │   ├── Doctors.js
│   │   │   ├── Appointments.js
│   │   │   └── MedicalRecords.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── package.json
└── README.md
```

## API Endpoints

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get a specific patient
- `POST /api/patients` - Create a new patient
- `PUT /api/patients/:id` - Update a patient
- `DELETE /api/patients/:id` - Delete a patient

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get a specific doctor
- `POST /api/doctors` - Create a new doctor
- `PUT /api/doctors/:id` - Update a doctor
- `DELETE /api/doctors/:id` - Delete a doctor

### Appointments
- `GET /api/appointments` - Get all appointments
- `POST /api/appointments` - Create a new appointment
- `PUT /api/appointments/:id` - Update an appointment
- `DELETE /api/appointments/:id` - Delete an appointment

### Medical Records
- `GET /api/medical-records` - Get all medical records
- `GET /api/medical-records/patient/:patientId` - Get records for a specific patient
- `POST /api/medical-records` - Create a new medical record

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Usage

1. **Add Patients**: Navigate to the Patients section and click "Add Patient" to register new patients.

2. **Add Doctors**: Go to the Doctors section and add doctor profiles with their specializations.

3. **Schedule Appointments**: In the Appointments section, schedule appointments by selecting a patient and doctor, along with date and time.

4. **Manage Medical Records**: Add medical records in the Medical Records section, including diagnosis, treatment, and prescriptions.

5. **View Dashboard**: Check the dashboard for an overview of all statistics and operations.

## Data Storage

The application uses JSON files for data storage, which are automatically created in the `server/data/` directory. This makes it easy to:
- Backup data by copying the JSON files
- Migrate to a database later
- Test and develop without database setup

## Future Enhancements

- User authentication and authorization
- Database integration (MongoDB, PostgreSQL, etc.)
- Advanced search and filtering
- Reports and analytics
- Email notifications
- Billing and payment management
- Inventory management

## License

This project is open source and available for educational purposes.

## Support

For issues or questions, please create an issue in the repository.



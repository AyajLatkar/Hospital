const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Data directory
const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    console.error('Error creating data directory:', error);
  }
}

// Helper function to read JSON file
async function readDataFile(filename) {
  try {
    const filePath = path.join(DATA_DIR, filename);
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Helper function to write JSON file
async function writeDataFile(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Initialize data files
async function initializeData() {
  try {
    await ensureDataDir();
    
    // Initialize all data files
    const files = ['patients.json', 'doctors.json', 'appointments.json', 'medicalRecords.json', 'bills.json'];
    
    for (const file of files) {
      const data = await readDataFile(file);
      // If file doesn't exist or is empty, create it with empty array
      if (!Array.isArray(data) || data.length === 0) {
        await writeDataFile(file, []);
      }
    }
    
    console.log('Data files initialized successfully');
  } catch (error) {
    console.error('Error initializing data files:', error);
  }
}

// ========== PATIENTS ROUTES ==========
app.get('/api/patients', async (req, res) => {
  try {
    const patients = await readDataFile('patients.json');
    res.json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/patients/:id', async (req, res) => {
  try {
    const patients = await readDataFile('patients.json');
    const patient = patients.find(p => p.id === req.params.id);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/patients', async (req, res) => {
  try {
    const patients = await readDataFile('patients.json');
    const newPatient = {
      id: uuidv4(),
      ...req.body,
      createdAt: new Date().toISOString()
    };
    patients.push(newPatient);
    await writeDataFile('patients.json', patients);
    res.status(201).json(newPatient);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/patients/:id', async (req, res) => {
  try {
    const patients = await readDataFile('patients.json');
    const index = patients.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    patients[index] = { ...patients[index], ...req.body, updatedAt: new Date().toISOString() };
    await writeDataFile('patients.json', patients);
    res.json(patients[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/patients/:id', async (req, res) => {
  try {
    const patients = await readDataFile('patients.json');
    const filtered = patients.filter(p => p.id !== req.params.id);
    await writeDataFile('patients.json', filtered);
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== DOCTORS ROUTES ==========
app.get('/api/doctors', async (req, res) => {
  try {
    const doctors = await readDataFile('doctors.json');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/doctors/:id', async (req, res) => {
  try {
    const doctors = await readDataFile('doctors.json');
    const doctor = doctors.find(d => d.id === req.params.id);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/doctors', async (req, res) => {
  try {
    const doctors = await readDataFile('doctors.json');
    const newDoctor = {
      id: uuidv4(),
      ...req.body,
      createdAt: new Date().toISOString()
    };
    doctors.push(newDoctor);
    await writeDataFile('doctors.json', doctors);
    res.status(201).json(newDoctor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/doctors/:id', async (req, res) => {
  try {
    const doctors = await readDataFile('doctors.json');
    const index = doctors.findIndex(d => d.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    doctors[index] = { ...doctors[index], ...req.body, updatedAt: new Date().toISOString() };
    await writeDataFile('doctors.json', doctors);
    res.json(doctors[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/doctors/:id', async (req, res) => {
  try {
    const doctors = await readDataFile('doctors.json');
    const filtered = doctors.filter(d => d.id !== req.params.id);
    await writeDataFile('doctors.json', filtered);
    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== APPOINTMENTS ROUTES ==========
app.get('/api/appointments', async (req, res) => {
  try {
    const appointments = await readDataFile('appointments.json');
    const patients = await readDataFile('patients.json');
    const doctors = await readDataFile('doctors.json');
    
    const enriched = appointments.map(apt => {
      const patient = patients.find(p => p.id === apt.patientId);
      const doctor = doctors.find(d => d.id === apt.doctorId);
      return {
        ...apt,
        patientName: patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown',
        doctorName: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : 'Unknown'
      };
    });
    
    res.json(enriched);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/appointments', async (req, res) => {
  try {
    const appointments = await readDataFile('appointments.json');
    const newAppointment = {
      id: uuidv4(),
      ...req.body,
      status: req.body.status || 'scheduled',
      createdAt: new Date().toISOString()
    };
    appointments.push(newAppointment);
    await writeDataFile('appointments.json', appointments);
    res.status(201).json(newAppointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/appointments/:id', async (req, res) => {
  try {
    const appointments = await readDataFile('appointments.json');
    const index = appointments.findIndex(a => a.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    appointments[index] = { ...appointments[index], ...req.body, updatedAt: new Date().toISOString() };
    await writeDataFile('appointments.json', appointments);
    res.json(appointments[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/appointments/:id', async (req, res) => {
  try {
    const appointments = await readDataFile('appointments.json');
    const filtered = appointments.filter(a => a.id !== req.params.id);
    await writeDataFile('appointments.json', filtered);
    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== MEDICAL RECORDS ROUTES ==========
app.get('/api/medical-records', async (req, res) => {
  try {
    const records = await readDataFile('medicalRecords.json');
    const patients = await readDataFile('patients.json');
    const doctors = await readDataFile('doctors.json');
    
    const enriched = records.map(record => {
      const patient = patients.find(p => p.id === record.patientId);
      const doctor = doctors.find(d => d.id === record.doctorId);
      return {
        ...record,
        patientName: patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown',
        doctorName: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : 'Unknown'
      };
    });
    
    res.json(enriched);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/medical-records/patient/:patientId', async (req, res) => {
  try {
    const records = await readDataFile('medicalRecords.json');
    const patientRecords = records.filter(r => r.patientId === req.params.patientId);
    res.json(patientRecords);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/medical-records', async (req, res) => {
  try {
    const records = await readDataFile('medicalRecords.json');
    const newRecord = {
      id: uuidv4(),
      ...req.body,
      createdAt: new Date().toISOString()
    };
    records.push(newRecord);
    await writeDataFile('medicalRecords.json', records);
    res.status(201).json(newRecord);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== DASHBOARD STATS ==========
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const patients = await readDataFile('patients.json');
    const doctors = await readDataFile('doctors.json');
    const appointments = await readDataFile('appointments.json');
    const today = new Date().toISOString().split('T')[0];
    
    const todayAppointments = appointments.filter(apt => 
      apt.date && apt.date.split('T')[0] === today
    );
    
    const upcomingAppointments = appointments.filter(apt => 
      apt.status === 'scheduled' && new Date(apt.date) >= new Date()
    );
    
    res.json({
      totalPatients: patients.length,
      totalDoctors: doctors.length,
      totalAppointments: appointments.length,
      todayAppointments: todayAppointments.length,
      upcomingAppointments: upcomingAppointments.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== AI ENDPOINTS ==========
app.post('/api/ai/analyze-symptoms', async (req, res) => {
  try {
    const { symptoms, patientId } = req.body;
    
    // AI symptom analysis (can be enhanced with ML models)
    const symptomKeywords = {
      'fever': { severity: 'moderate', urgency: 'medium', recommendation: 'Monitor temperature. See doctor if persists >3 days or >101°F' },
      'headache': { severity: 'mild', urgency: 'low', recommendation: 'Rest, hydrate, OTC pain relief. See doctor if severe/persistent' },
      'cough': { severity: 'mild', urgency: 'low', recommendation: 'Stay hydrated, use humidifier. See doctor if >1 week or severe' },
      'chest pain': { severity: 'high', urgency: 'high', recommendation: 'Seek immediate medical attention' },
      'shortness of breath': { severity: 'high', urgency: 'high', recommendation: 'Seek immediate medical attention' },
      'nausea': { severity: 'moderate', urgency: 'medium', recommendation: 'Stay hydrated, light meals. See doctor if persistent' },
      'dizziness': { severity: 'moderate', urgency: 'medium', recommendation: 'Rest, hydrate. See doctor if frequent/severe' }
    };

    const foundSymptoms = [];
    const lowerSymptoms = symptoms.toLowerCase();
    
    for (const [symptom, info] of Object.entries(symptomKeywords)) {
      if (lowerSymptoms.includes(symptom)) {
        foundSymptoms.push({ symptom, ...info });
      }
    }

    // Calculate overall risk score
    let riskScore = 0;
    foundSymptoms.forEach(s => {
      if (s.urgency === 'high') riskScore += 40;
      else if (s.urgency === 'medium') riskScore += 20;
      else riskScore += 10;
    });

    res.json({
      symptoms: foundSymptoms,
      riskScore: Math.min(riskScore, 100),
      recommendation: foundSymptoms.length > 0 
        ? foundSymptoms.map(s => `${s.symptom}: ${s.recommendation}`).join('; ')
        : 'Consider scheduling an appointment for proper evaluation',
      suggestedDoctors: foundSymptoms.length > 0 ? getSuggestedDoctors(foundSymptoms) : []
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/ai/predict-appointments', async (req, res) => {
  try {
    const appointments = await readDataFile('appointments.json');
    const patients = await readDataFile('patients.json');
    
    // Predict next month's appointments based on patterns
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    
    // Analyze historical patterns
    const monthlyAverages = {};
    appointments.forEach(apt => {
      if (apt.date) {
        const date = new Date(apt.date);
        const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
        monthlyAverages[monthKey] = (monthlyAverages[monthKey] || 0) + 1;
      }
    });

    const avgAppointments = Object.values(monthlyAverages).reduce((a, b) => a + b, 0) / Math.max(Object.keys(monthlyAverages).length, 1);
    
    // Predict based on patient growth
    const patientGrowthRate = patients.length > 0 ? 0.1 : 0; // 10% growth assumption
    const predictedAppointments = Math.ceil(avgAppointments * (1 + patientGrowthRate));

    res.json({
      predictedAppointments,
      confidence: 0.75,
      factors: [
        `Historical average: ${Math.round(avgAppointments)} appointments/month`,
        `Patient growth rate: ${(patientGrowthRate * 100).toFixed(0)}%`,
        `Current patient base: ${patients.length}`
      ]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/ai/patient-risk/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const patients = await readDataFile('patients.json');
    const records = await readDataFile('medicalRecords.json');
    
    const patient = patients.find(p => p.id === patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const patientRecords = records.filter(r => r.patientId === patientId);
    
    let riskScore = 0;
    const factors = [];

    // Age factor
    if (patient.dateOfBirth) {
      const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();
      if (age > 65) {
        riskScore += 25;
        factors.push('Advanced age (65+)');
      } else if (age > 50) {
        riskScore += 15;
        factors.push('Middle age (50-65)');
      }
    }

    // Medical history
    if (patientRecords.length > 5) {
      riskScore += 20;
      factors.push('Multiple medical records');
    } else if (patientRecords.length > 2) {
      riskScore += 10;
      factors.push('Some medical history');
    }

    // Recent visits
    const recentRecords = patientRecords.filter(r => {
      const recordDate = new Date(r.date);
      const daysDiff = (new Date() - recordDate) / (1000 * 60 * 60 * 24);
      return daysDiff < 90;
    });

    if (recentRecords.length > 0) {
      riskScore += 15;
      factors.push('Recent medical visits');
    }

    // Blood group
    if (patient.bloodGroup) {
      riskScore += 5;
      factors.push(`Blood group: ${patient.bloodGroup}`);
    }

    const riskLevel = riskScore >= 40 ? 'High' : riskScore >= 20 ? 'Medium' : 'Low';

    res.json({
      patientId,
      patientName: `${patient.firstName} ${patient.lastName}`,
      riskScore: Math.min(riskScore, 100),
      riskLevel,
      factors,
      recommendations: getRiskRecommendations(riskLevel, riskScore)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper functions
function getSuggestedDoctors(symptoms) {
  const specializationMap = {
    'chest pain': 'Cardiologist',
    'shortness of breath': 'Pulmonologist',
    'headache': 'Neurologist',
    'fever': 'General Practitioner',
    'cough': 'Pulmonologist'
  };

  const specializations = new Set();
  symptoms.forEach(s => {
    if (specializationMap[s.symptom]) {
      specializations.add(specializationMap[s.symptom]);
    }
  });

  return Array.from(specializations);
}

function getRiskRecommendations(riskLevel, score) {
  const recommendations = [];
  
  if (riskLevel === 'High') {
    recommendations.push('Schedule regular checkups (every 3-6 months)');
    recommendations.push('Monitor vital signs regularly');
    recommendations.push('Consider preventive care programs');
  } else if (riskLevel === 'Medium') {
    recommendations.push('Schedule annual health checkups');
    recommendations.push('Maintain healthy lifestyle');
    recommendations.push('Follow up on any ongoing treatments');
  } else {
    recommendations.push('Continue regular health monitoring');
    recommendations.push('Maintain preventive care schedule');
  }

  return recommendations;
}

// ========== BILLING ROUTES ==========
app.get('/api/bills', async (req, res) => {
  try {
    const bills = await readDataFile('bills.json');
    res.json(bills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bills/:id', async (req, res) => {
  try {
    const bills = await readDataFile('bills.json');
    const bill = bills.find(b => b.id === req.params.id);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    res.json(bill);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/bills', async (req, res) => {
  try {
    const bills = await readDataFile('bills.json');
    const newBill = {
      id: uuidv4(),
      ...req.body,
      createdAt: new Date().toISOString()
    };
    bills.push(newBill);
    await writeDataFile('bills.json', bills);
    res.status(201).json(newBill);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/bills/:id', async (req, res) => {
  try {
    const bills = await readDataFile('bills.json');
    const index = bills.findIndex(b => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    bills[index] = { ...bills[index], ...req.body, updatedAt: new Date().toISOString() };
    await writeDataFile('bills.json', bills);
    res.json(bills[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/bills/:id', async (req, res) => {
  try {
    const bills = await readDataFile('bills.json');
    const filtered = bills.filter(b => b.id !== req.params.id);
    await writeDataFile('bills.json', filtered);
    res.json({ message: 'Bill deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
initializeData().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});



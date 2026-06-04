const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const dbService = require('./config/dbService');

// Load environment variables
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Import Controllers & Middlewares
const { loginUser, registerUser } = require('./controllers/authController');
const {
  getHRConsultants,
  createHRConsultant,
  getHRDetails,
  updateHRConsultant,
  deleteHRConsultant,
  addBadge,
  removeBadge,
  getProfile
} = require('./controllers/userController');
const {
  getLeads,
  getHRLeads,
  createLead,
  createMultipleLeads,
  updateLead
} = require('./controllers/leadController');
const {
  toggleBreak,
  toggleWFH,
  getAttendanceFeed,
  clockInHR,
  clockOutHR
} = require('./controllers/attendanceController');

const { protect, adminOnly } = require('./middleware/authMiddleware');

// Routes definitions
// 1. Auth routes
app.post('/api/auth/login', loginUser);
app.post('/api/auth/register', registerUser);

// 2. User management routes (Admin)
app.get('/api/users/hr', protect, adminOnly, getHRConsultants);
app.post('/api/users/hr', protect, adminOnly, createHRConsultant);
app.get('/api/users/hr/:id', protect, adminOnly, getHRDetails);
app.put('/api/users/hr/:id', protect, adminOnly, updateHRConsultant);
app.delete('/api/users/hr/:id', protect, adminOnly, deleteHRConsultant);
app.post('/api/users/hr/:id/badges', protect, adminOnly, addBadge);
app.delete('/api/users/hr/:id/badges', protect, adminOnly, removeBadge);
app.get('/api/users/profile', protect, getProfile);

// 3. Lead management routes
app.get('/api/leads', protect, adminOnly, getLeads);
app.get('/api/leads/my', protect, getHRLeads);
app.post('/api/leads', protect, createLead);
app.post('/api/leads/bulk', protect, createMultipleLeads);
app.put('/api/leads/:id', protect, updateLead);

// 4. Attendance & WFH routes
app.post('/api/attendance/break', protect, toggleBreak);
app.post('/api/attendance/wfh', protect, toggleWFH);
app.get('/api/attendance/feed', protect, adminOnly, getAttendanceFeed);
app.post('/api/attendance/clock-in', protect, clockInHR);
app.post('/api/attendance/clock-out', protect, clockOutHR);

// Health check / status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    database: dbService.getIsMongo() ? 'MongoDB' : 'JSON DB FileFallback',
    time: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;

// Start database and then express server
const startServer = async () => {
  await dbService.connectDb();
  app.listen(PORT, () => {
    console.log(`📡 Backend Server is running on port ${PORT}`);
  });
};

startServer();

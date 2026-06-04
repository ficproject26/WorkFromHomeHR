const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventType: {
    type: String,
    enum: ['login', 'logout', 'break_start', 'break_end', 'wfh_toggle_on', 'wfh_toggle_off'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  details: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('Attendance', AttendanceSchema);

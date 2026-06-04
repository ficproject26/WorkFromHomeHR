const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  mobile: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  aadharCard: {
    type: String
  },
  panCard: {
    type: String
  },
  role: {
    type: String,
    enum: ['admin', 'hr'],
    default: 'hr'
  },
  badges: {
    type: [String],
    default: ['Newbie'] // Default badge
  },
  wfhStatus: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'break', 'inactive'],
    default: 'inactive'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);

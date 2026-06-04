const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  mobile: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['New', 'Follow Up', 'Exemption', 'Converted', 'Not Interested'],
    default: 'New'
  },
  notes: {
    type: String,
    default: ''
  },
  source: {
    type: String,
    enum: ['admin', 'hr'],
    default: 'hr'
  },
  joinedRole: {
    type: String,
    default: ''
  },
  joinedCompany: {
    type: String,
    default: ''
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Lead', LeadSchema);

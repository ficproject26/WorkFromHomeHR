const bcrypt = require('bcryptjs');
const dbService = require('../config/dbService');

// @desc    Get all HR consultants
// @route   GET /api/users/hr
// @access  Private/Admin
const getHRConsultants = async (req, res) => {
  try {
    const hrs = await dbService.users.find({ role: 'hr' });
    const leads = await dbService.leads.find({});
    
    // Add stats to each HR object
    const hrsWithStats = hrs.map(hr => {
      const hrLeads = leads.filter(l => l.assignedTo.toString() === hr._id.toString());
      const won = hrLeads.filter(l => l.status === 'Converted').length;
      
      const hrCopy = { ...hr };
      delete hrCopy.password;
      
      return {
        ...hrCopy,
        leadsCount: hrLeads.length,
        wonCount: won,
        badgesCount: hr.badges ? hr.badges.length : 0
      };
    });

    res.json(hrsWithStats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching HR consultants' });
  }
};

// @desc    Create a new HR consultant
// @route   POST /api/users/hr
// @access  Private/Admin
const createHRConsultant = async (req, res) => {
  const { name, email, mobile, password, role, aadharCard, panCard } = req.body;

  try {
    if (!name || !email || !mobile || !password) {
      return res.status(400).json({ message: 'Please provide all details' });
    }

    const hrExists = await dbService.users.findOne({ email });
    if (hrExists) {
      return res.status(400).json({ message: 'HR consultant with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newHr = await dbService.users.create({
      name,
      email,
      mobile,
      password: hashedPassword,
      role: role || 'hr',
      aadharCard: aadharCard || '',
      panCard: panCard || '',
      badges: ['Newbie'],
      wfhStatus: false,
      status: 'inactive'
    });

    const hrResponse = { ...newHr };
    delete hrResponse.password;

    res.status(201).json(hrResponse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating HR consultant' });
  }
};

// @desc    Get detailed stats of an HR consultant
// @route   GET /api/users/hr/:id
// @access  Private/Admin
const getHRDetails = async (req, res) => {
  try {
    const hr = await dbService.users.findById(req.params.id);
    if (!hr || hr.role !== 'hr') {
      return res.status(404).json({ message: 'HR consultant not found' });
    }

    // Fetch all leads assigned to this HR
    const leads = await dbService.leads.find({ assignedTo: hr._id.toString() });
    
    // Fetch attendance log
    const attendance = await dbService.attendance.find({ userId: hr._id.toString() });

    // Calculate metrics
    const totalLeads = leads.length;
    const converted = leads.filter(l => l.status === 'Converted').length;
    const followUp = leads.filter(l => l.status === 'Follow Up').length;
    const exemption = leads.filter(l => l.status === 'Exemption').length;
    const notInterested = leads.filter(l => l.status === 'Not Interested').length;
    
    const badgesCount = hr.badges ? hr.badges.length : 0;
    const loginsCount = attendance.filter(a => a.eventType === 'login').length;
    const conversionRate = totalLeads > 0 ? Math.round((converted / totalLeads) * 100) : 0;

    const hrCopy = { ...hr };
    delete hrCopy.password;

    res.json({
      hr: hrCopy,
      metrics: {
        totalLeads,
        converted,
        followUp,
        exemption,
        notInterested,
        badgesCount,
        loginsCount,
        conversionRate
      },
      leads,
      attendance
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching HR details' });
  }
};

// @desc    Update HR consultant details (or Account tab)
// @route   PUT /api/users/hr/:id
// @access  Private/Admin
const updateHRConsultant = async (req, res) => {
  const { name, email, mobile, password, wfhStatus } = req.body;

  try {
    const hr = await dbService.users.findById(req.params.id);
    if (!hr) {
      return res.status(404).json({ message: 'HR consultant not found' });
    }

    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (mobile) updates.mobile = mobile;
    if (wfhStatus !== undefined) updates.wfhStatus = wfhStatus;
    
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(password, salt);
    }

    const updatedHr = await dbService.users.findByIdAndUpdate(req.params.id, updates);
    
    const hrResponse = { ...updatedHr };
    delete hrResponse.password;

    res.json(hrResponse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating HR consultant' });
  }
};

// @desc    Delete HR consultant
// @route   DELETE /api/users/hr/:id
// @access  Private/Admin
const deleteHRConsultant = async (req, res) => {
  try {
    const hr = await dbService.users.findById(req.params.id);
    if (!hr || hr.role !== 'hr') {
      return res.status(404).json({ message: 'HR consultant not found' });
    }

    await dbService.users.findByIdAndDelete(req.params.id);
    res.json({ message: 'HR consultant deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting HR consultant' });
  }
};

// @desc    Add badge to HR consultant
// @route   POST /api/users/hr/:id/badges
// @access  Private/Admin
const addBadge = async (req, res) => {
  const { badgeName } = req.body;
  try {
    const hr = await dbService.users.findById(req.params.id);
    if (!hr) {
      return res.status(404).json({ message: 'HR consultant not found' });
    }

    if (hr.badges && hr.badges.includes(badgeName)) {
      return res.status(400).json({ message: 'Badge already awarded' });
    }

    const updatedHr = await dbService.users.findByIdAndUpdate(req.params.id, {
      $push: { badges: badgeName }
    });

    res.json(updatedHr.badges);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding badge' });
  }
};

// @desc    Remove badge from HR consultant
// @route   DELETE /api/users/hr/:id/badges
// @access  Private/Admin
const removeBadge = async (req, res) => {
  const { badgeName } = req.body;
  try {
    const hr = await dbService.users.findById(req.params.id);
    if (!hr) {
      return res.status(404).json({ message: 'HR consultant not found' });
    }

    const updatedHr = await dbService.users.findByIdAndUpdate(req.params.id, {
      $pull: { badges: badgeName }
    });

    res.json(updatedHr.badges);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error removing badge' });
  }
};

// @desc    Get logged in user profile and stats
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const hr = await dbService.users.findById(req.user.id);
    if (!hr) {
      return res.status(404).json({ message: 'User not found' });
    }

    const leads = await dbService.leads.find({ assignedTo: hr._id.toString() });
    const attendance = await dbService.attendance.find({ userId: hr._id.toString() });

    const totalLeads = leads.length;
    const converted = leads.filter(l => l.status === 'Converted').length;
    const loginsCount = attendance.filter(a => a.eventType === 'login').length;
    
    // Calculate rating: conversion percentage relative to scale
    const conversionRate = totalLeads > 0 ? (converted / totalLeads) : 0;
    // Map to a beautiful profile rating scale, default to 2.5 if no leads or low conversion
    let rating = 2.5;
    if (totalLeads > 0) {
      rating = parseFloat((1.5 + (conversionRate * 3.5)).toFixed(1));
    }

    const hrCopy = { ...hr };
    delete hrCopy.password;

    res.json({
      hr: hrCopy,
      stats: {
        totalLeads,
        converted,
        loginsCount,
        rating
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

module.exports = {
  getHRConsultants,
  createHRConsultant,
  getHRDetails,
  updateHRConsultant,
  deleteHRConsultant,
  addBadge,
  removeBadge,
  getProfile
};

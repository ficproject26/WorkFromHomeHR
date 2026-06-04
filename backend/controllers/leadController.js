const dbService = require('../config/dbService');

// @desc    Get all leads in system
// @route   GET /api/leads
// @access  Private/Admin
const getLeads = async (req, res) => {
  try {
    const leads = await dbService.leads.find({});
    res.json(leads);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching leads' });
  }
};

// @desc    Get leads assigned to logged in HR
// @route   GET /api/leads/my
// @access  Private/HR
const getHRLeads = async (req, res) => {
  try {
    const leads = await dbService.leads.find({ assignedTo: req.user.id });
    res.json(leads);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching your leads' });
  }
};

// @desc    Create a single lead
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res) => {
  const { name, mobile, assignedTo } = req.body;
  
  // If HR, assign to themselves, if Admin, assign to the specified HR
  const targetHRId = req.user.role === 'admin' ? assignedTo : req.user.id;
  const leadSource = req.user.role === 'admin' ? 'admin' : 'hr';

  try {
    if (!name || !mobile) {
      return res.status(400).json({ message: 'Please provide name and mobile number' });
    }

    if (!targetHRId) {
      return res.status(400).json({ message: 'No HR consultant assigned to this lead' });
    }

    const newLead = await dbService.leads.create({
      name,
      mobile,
      status: 'New',
      notes: '',
      source: leadSource,
      assignedTo: targetHRId
    });

    res.status(201).json(newLead);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating lead' });
  }
};

// @desc    Create multiple leads in bulk
// @route   POST /api/leads/bulk
// @access  Private
const createMultipleLeads = async (req, res) => {
  const { text, assignedTo } = req.body;
  const targetHRId = req.user.role === 'admin' ? assignedTo : req.user.id;
  const leadSource = req.user.role === 'admin' ? 'admin' : 'hr';

  try {
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Please provide text data' });
    }

    if (!targetHRId) {
      return res.status(400).json({ message: 'No HR consultant assigned to these leads' });
    }

    const lines = text.split('\n');
    const leadsToCreate = [];

    lines.forEach(line => {
      if (!line.trim()) return;

      let name = '';
      let mobile = '';

      if (line.includes(',')) {
        const parts = line.split(',');
        name = parts[0].trim();
        mobile = parts[1].trim();
      } else {
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 2) {
          mobile = parts[parts.length - 1];
          name = parts.slice(0, parts.length - 1).join(' ');
        } else {
          name = line.trim();
          mobile = 'N/A';
        }
      }

      const cleanMobile = mobile.replace(/\D/g, '');

      if (name && cleanMobile) {
        leadsToCreate.push({
          name,
          mobile: cleanMobile,
          status: 'New',
          notes: '',
          source: leadSource,
          assignedTo: targetHRId
        });
      }
    });

    if (leadsToCreate.length === 0) {
      return res.status(400).json({ message: 'Could not parse any valid leads. Format: Name, Mobile' });
    }

    const createdLeads = await dbService.leads.createMany(leadsToCreate);
    res.status(201).json(createdLeads);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating bulk leads' });
  }
};

// @desc    Update a lead status, notes, and conversion details
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res) => {
  const { status, notes, joinedRole, joinedCompany } = req.body;

  try {
    const lead = await dbService.leads.find({ _id: req.params.id });
    if (!lead || lead.length === 0) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const updates = {};
    if (status) updates.status = status;
    if (notes !== undefined) updates.notes = notes;
    if (joinedRole !== undefined) updates.joinedRole = joinedRole;
    if (joinedCompany !== undefined) updates.joinedCompany = joinedCompany;

    const updatedLead = await dbService.leads.findByIdAndUpdate(req.params.id, updates);
    res.json(updatedLead);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating lead' });
  }
};

module.exports = {
  getLeads,
  getHRLeads,
  createLead,
  createMultipleLeads,
  updateLead
};

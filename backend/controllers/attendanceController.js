const dbService = require('../config/dbService');

// @desc    Toggle break status
// @route   POST /api/attendance/break
// @access  Private/HR
const toggleBreak = async (req, res) => {
  try {
    const hr = await dbService.users.findById(req.user.id);
    if (!hr) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isCurrentlyWorking = hr.status === 'active';
    const newStatus = isCurrentlyWorking ? 'break' : 'active';
    const eventType = isCurrentlyWorking ? 'break_start' : 'break_end';
    const details = isCurrentlyWorking ? 'Took a break' : 'Resumed work';

    // Update user status
    const updatedHr = await dbService.users.findByIdAndUpdate(req.user.id, {
      status: newStatus
    });

    // Create attendance log
    await dbService.attendance.create({
      userId: req.user.id,
      eventType,
      details: hr.wfhStatus ? `${details} (Work From Home)` : `${details} (Office)`
    });

    delete updatedHr.password;
    res.json(updatedHr);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error toggling break' });
  }
};

// @desc    Toggle WFH status
// @route   POST /api/attendance/wfh
// @access  Private/HR
const toggleWFH = async (req, res) => {
  try {
    const hr = await dbService.users.findById(req.user.id);
    if (!hr) {
      return res.status(404).json({ message: 'User not found' });
    }

    const newWfh = !hr.wfhStatus;
    const eventType = newWfh ? 'wfh_toggle_on' : 'wfh_toggle_off';
    const details = newWfh ? 'Switched to Work From Home' : 'Switched to Office Work';

    const updatedHr = await dbService.users.findByIdAndUpdate(req.user.id, {
      wfhStatus: newWfh
    });

    await dbService.attendance.create({
      userId: req.user.id,
      eventType,
      details
    });

    delete updatedHr.password;
    res.json(updatedHr);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error toggling WFH' });
  }
};

// @desc    Get all attendance events (Admin view)
// @route   GET /api/attendance/feed
// @access  Private/Admin
const getAttendanceFeed = async (req, res) => {
  try {
    const logs = await dbService.attendance.find({});
    const users = await dbService.users.find({});

    // Populate user info manually (works for both Mongo and JSON)
    const populatedLogs = logs.map(log => {
      const user = users.find(u => u._id.toString() === log.userId.toString());
      return {
        ...log,
        user: user ? {
          _id: user._id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          wfhStatus: user.wfhStatus
        } : null
      };
    });

    res.json(populatedLogs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching attendance feed' });
  }
};

// @desc    Clock In HR
// @route   POST /api/attendance/clock-in
// @access  Private/HR
const clockInHR = async (req, res) => {
  try {
    const hr = await dbService.users.findById(req.user.id);
    if (hr && hr.role === 'hr') {
      const updatedHr = await dbService.users.findByIdAndUpdate(req.user.id, {
        status: 'active'
      });

      await dbService.attendance.create({
        userId: req.user.id,
        eventType: 'login',
        details: hr.wfhStatus ? 'Clocked In (Work From Home)' : 'Clocked In (Office)'
      });

      delete updatedHr.password;
      return res.json({ message: 'Clocked in successfully', user: updatedHr });
    }

    res.status(403).json({ message: 'Only HR can clock in' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error clocking in' });
  }
};

// @desc    Clock Out HR and set status to inactive
// @route   POST /api/attendance/clock-out
// @access  Private/HR
const clockOutHR = async (req, res) => {
  try {
    const hr = await dbService.users.findById(req.user.id);
    if (hr && hr.role === 'hr') {
      const updatedHr = await dbService.users.findByIdAndUpdate(req.user.id, {
        status: 'inactive'
      });

      await dbService.attendance.create({
        userId: req.user.id,
        eventType: 'logout',
        details: 'Logged out'
      });

      delete updatedHr.password;
      return res.json({ message: 'Clocked out successfully', user: updatedHr });
    }

    res.status(403).json({ message: 'Only HR can clock out' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error clocking out' });
  }
};

module.exports = {
  toggleBreak,
  toggleWFH,
  getAttendanceFeed,
  clockInHR,
  clockOutHR
};

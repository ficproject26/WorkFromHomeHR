const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Models
const User = require('../models/User');
const Lead = require('../models/Lead');
const Attendance = require('../models/Attendance');

const dbPath = path.join(__dirname, '../data/db.json');

// Ensure database folder exists
if (!fs.existsSync(path.dirname(dbPath))) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

// Initial seed data
const getInitialDbState = () => {
  const bcrypt = require('bcryptjs');
  const adminSalt = bcrypt.genSaltSync(10);

  // Generate constant IDs matching ObjectId format
  const adminId = '507f1f77bcf86cd799439011';

  const users = [
    {
      _id: adminId,
      name: 'Admin User',
      email: 'admin@forgeindia.in',
      mobile: '9999999999',
      password: bcrypt.hashSync('adminpassword', adminSalt),
      role: 'admin',
      badges: ['Manager'],
      wfhStatus: false,
      status: 'active',
      createdAt: new Date().toISOString()
    }
  ];

  const leads = [];
  const attendance = [];

  return { users, leads, attendance };
};

// Initialize database file with seeded fields if it doesn't exist
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify(getInitialDbState(), null, 2));
}

let isMongoConnected = false;

const connectDb = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.log('⚠️ MONGODB_URI not specified. Falling back to local JSON database.');
    isMongoConnected = false;
    return false;
  }
  try {
    await mongoose.connect(mongoUri);
    console.log('🚀 Connected to MongoDB successfully!');
    isMongoConnected = true;
    
    // Seed MongoDB only if empty
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('🌱 Seeding MongoDB with initial data...');
      const seed = getInitialDbState();
      
      const usersToInsert = seed.users.map(u => ({ ...u, _id: new mongoose.Types.ObjectId(u._id) }));
      const leadsToInsert = seed.leads.map(l => ({ ...l, _id: new mongoose.Types.ObjectId(l._id), assignedTo: new mongoose.Types.ObjectId(l.assignedTo) }));
      const attendanceToInsert = seed.attendance.map(a => ({ ...a, _id: new mongoose.Types.ObjectId(a._id), userId: new mongoose.Types.ObjectId(a.userId) }));
      
      await User.insertMany(usersToInsert);
      await Lead.insertMany(leadsToInsert);
      await Attendance.insertMany(attendanceToInsert);
      console.log('🌱 MongoDB seeding completed!');
    } else {
      console.log('🌱 MongoDB already seeded. Skipping initialization.');
    }
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('⚠️ Falling back to local JSON database.');
    isMongoConnected = false;
    return false;
  }
};

const readJson = () => {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading JSON DB file:', err);
    return { users: [], leads: [], attendance: [] };
  }
};

const writeJson = (data) => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing JSON DB file:', err);
  }
};

const generateId = () => {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
};

// Uniform DB operations abstraction
const dbService = {
  connectDb,
  getIsMongo: () => isMongoConnected,
  
  users: {
    find: async (query = {}) => {
      if (isMongoConnected) {
        return await User.find(query).lean();
      }
      const data = readJson();
      return data.users.filter(u => {
        for (let key in query) {
          if (query[key] !== u[key]) return false;
        }
        return true;
      });
    },
    
    findOne: async (query = {}) => {
      if (isMongoConnected) {
        return await User.findOne(query).lean();
      }
      const data = readJson();
      return data.users.find(u => {
        for (let key in query) {
          if (query[key] !== u[key]) return false;
        }
        return true;
      }) || null;
    },
    
    findById: async (id) => {
      if (isMongoConnected) {
        return await User.findById(id).lean();
      }
      const data = readJson();
      return data.users.find(u => u._id === id.toString()) || null;
    },
    
    create: async (userData) => {
      if (isMongoConnected) {
        const newUser = new User(userData);
        return (await newUser.save()).toObject();
      }
      const data = readJson();
      const newUser = {
        _id: generateId(),
        badges: ['Newbie'],
        wfhStatus: false,
        status: 'inactive',
        createdAt: new Date().toISOString(),
        ...userData
      };
      data.users.push(newUser);
      writeJson(data);
      return newUser;
    },
    
    findByIdAndUpdate: async (id, update) => {
      const idStr = id.toString();
      if (isMongoConnected) {
        return await User.findByIdAndUpdate(idStr, update, { new: true }).lean();
      }
      const data = readJson();
      const index = data.users.findIndex(u => u._id === idStr);
      if (index === -1) return null;
      
      const updatedUser = { ...data.users[index] };
      const fieldUpdates = update.$set || update;
      const pushUpdates = update.$push;
      const pullUpdates = update.$pull;
      
      for (let key in fieldUpdates) {
        updatedUser[key] = fieldUpdates[key];
      }
      
      if (pushUpdates) {
        for (let key in pushUpdates) {
          if (Array.isArray(updatedUser[key])) {
            updatedUser[key].push(pushUpdates[key]);
          }
        }
      }
      
      if (pullUpdates) {
        for (let key in pullUpdates) {
          if (Array.isArray(updatedUser[key])) {
            updatedUser[key] = updatedUser[key].filter(item => item !== pullUpdates[key]);
          }
        }
      }
      
      data.users[index] = updatedUser;
      writeJson(data);
      return updatedUser;
    },
    
    findByIdAndDelete: async (id) => {
      const idStr = id.toString();
      if (isMongoConnected) {
        return await User.findByIdAndDelete(idStr).lean();
      }
      const data = readJson();
      const user = data.users.find(u => u._id === idStr);
      if (!user) return null;
      
      data.users = data.users.filter(u => u._id !== idStr);
      data.leads = data.leads.filter(l => l.assignedTo !== idStr);
      data.attendance = data.attendance.filter(a => a.userId !== idStr);
      
      writeJson(data);
      return user;
    }
  },
  
  leads: {
    find: async (query = {}) => {
      if (isMongoConnected) {
        return await Lead.find(query).lean();
      }
      const data = readJson();
      return data.leads.filter(l => {
        for (let key in query) {
          if (query[key] !== l[key]) return false;
        }
        return true;
      });
    },
    
    create: async (leadData) => {
      if (isMongoConnected) {
        const newLead = new Lead(leadData);
        return (await newLead.save()).toObject();
      }
      const data = readJson();
      const newLead = {
        _id: generateId(),
        status: 'New',
        notes: '',
        source: 'hr',
        joinedRole: '',
        joinedCompany: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...leadData
      };
      data.leads.push(newLead);
      writeJson(data);
      return newLead;
    },
    
    createMany: async (leadsArray) => {
      if (isMongoConnected) {
        return await Lead.insertMany(leadsArray);
      }
      const data = readJson();
      const insertedLeads = leadsArray.map(lead => ({
        _id: generateId(),
        status: 'New',
        notes: '',
        source: 'hr',
        joinedRole: '',
        joinedCompany: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...lead
      }));
      data.leads.push(...insertedLeads);
      writeJson(data);
      return insertedLeads;
    },
    
    findByIdAndUpdate: async (id, update) => {
      const idStr = id.toString();
      if (isMongoConnected) {
        return await Lead.findByIdAndUpdate(idStr, { ...update, updatedAt: Date.now() }, { new: true }).lean();
      }
      const data = readJson();
      const index = data.leads.findIndex(l => l._id === idStr);
      if (index === -1) return null;
      
      const updatedLead = { 
        ...data.leads[index], 
        ...update, 
        updatedAt: new Date().toISOString() 
      };
      
      data.leads[index] = updatedLead;
      writeJson(data);
      return updatedLead;
    }
  },
  
  attendance: {
    find: async (query = {}) => {
      if (isMongoConnected) {
        return await Attendance.find(query).sort({ timestamp: -1 }).lean();
      }
      const data = readJson();
      const filtered = data.attendance.filter(a => {
        for (let key in query) {
          if (query[key] !== a[key]) return false;
        }
        return true;
      });
      return filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },
    
    create: async (attendanceData) => {
      if (isMongoConnected) {
        const newLog = new Attendance(attendanceData);
        return (await newLog.save()).toObject();
      }
      const data = readJson();
      const newLog = {
        _id: generateId(),
        timestamp: new Date().toISOString(),
        details: '',
        ...attendanceData
      };
      data.attendance.push(newLog);
      writeJson(data);
      return newLog;
    }
  }
};

module.exports = dbService;

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const uri = 'mongodb+srv://WorkFromHomeHR:oh24a7OeC07Zb0kZ@cluster0.qtz7uki.mongodb.net/?appName=Cluster0';

async function reset() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const usersCollection = db.collection('users');
  
  const users = await usersCollection.find({}).toArray();
  console.log("Found users:", users.length);
  
  if (users.length > 0) {
    for (const u of users) {
      console.log("User:", u.email, u.role);
    }
    
    // Reset admin password
    const adminSalt = bcrypt.genSaltSync(10);
    const newPassword = bcrypt.hashSync('adminpassword', adminSalt);
    
    await usersCollection.updateOne(
      { email: 'admin@forgeindia.in' },
      { $set: { password: newPassword, role: 'admin' } }
    );
    console.log("Admin password reset successfully.");
  } else {
    console.log("No users found in MongoDB!");
    // Insert admin
    const adminSalt = bcrypt.genSaltSync(10);
    const newPassword = bcrypt.hashSync('adminpassword', adminSalt);
    await usersCollection.insertOne({
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
      name: 'Admin User',
      email: 'admin@forgeindia.in',
      mobile: '9999999999',
      password: newPassword,
      role: 'admin',
      badges: ['Manager'],
      wfhStatus: false,
      status: 'active',
      createdAt: new Date().toISOString()
    });
    console.log("Admin created!");
  }
  
  process.exit(0);
}

reset();

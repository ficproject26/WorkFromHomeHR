const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const uri = 'mongodb+srv://WorkFromHomeHR:oh24a7OeC07Zb0kZ@cluster0.qtz7uki.mongodb.net/?appName=Cluster0';

async function testLogin() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const usersCollection = db.collection('users');
  
  const user = await usersCollection.findOne({ email: 'admin@forgeindia.in' });
  console.log("User found:", user ? "Yes" : "No");
  if (user) {
    console.log("User password hash:", user.password);
    const isMatch = await bcrypt.compare('adminpassword', user.password);
    console.log("Password matches 'adminpassword':", isMatch);
  }
  
  process.exit(0);
}

testLogin();

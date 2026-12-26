const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User');
const Workspace = require('./models/Workspace');

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';

if (!email || !password) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables before running create_admin.js.');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  let user = await User.findOne({ email });
  const hashedPassword = await bcrypt.hash(password, 10);

  if (!user) {
    const newWorkspace = new Workspace({
      name: 'Admin Workspace',
      subscription_tier: 'advanced',
    });
    await newWorkspace.save();

    user = new User({
      name: 'Admin User',
      email,
      password: hashedPassword,
      isTemporaryPassword: false,
      role: 'manager',
      isAdmin: true,
      workspace: newWorkspace._id,
      documentsUploaded: 0,
    });
    await user.save();
    console.log(`Admin user created for ${email}`);
  } else {
    user.password = hashedPassword;
    user.isAdmin = true;
    await user.save();
    console.log(`Admin user password updated for ${email}`);
  }
  await mongoose.disconnect();
  process.exit(0);
});

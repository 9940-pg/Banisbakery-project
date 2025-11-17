// testPassword.js
const bcrypt = require('bcryptjs');

// Replace these with your actual values
const plainPassword = 'YourNewAdminPassword123';
const hashedPasswordFromDB = '$2a$12$aZpQouR6z036/b05Crj.OuhBMX2v47zuPWpj7yhI4evKP3QhQAbpK';

bcrypt.compare(plainPassword, hashedPasswordFromDB, (err, isMatch) => {
  if (err) throw err;
  console.log('Password match:', isMatch);
});

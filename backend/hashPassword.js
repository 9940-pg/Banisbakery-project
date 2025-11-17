const bcrypt = require('bcryptjs');

async function generateHash() {
  const password = 'priyanka2025'; // replace with the admin password you want
  const hash = await bcrypt.hash(password, 12);
  console.log(hash);
}

generateHash();

const mongoose = require('mongoose');

const connection = () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/employee_db';
  mongoose
    .connect(mongoUri, {
      // mongoose v8 ignores deprecated options, keep explicit for clarity
    })
    .then(() => {
      console.log('Connected to MongoDB');
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error.message);
      process.exitCode = 1;
    });
};

module.exports = connection;
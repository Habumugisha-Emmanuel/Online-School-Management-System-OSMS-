const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hrms';
  await mongoose.connect(uri);
  console.log('MongoDB connected:', uri);
};

module.exports = connectDB;

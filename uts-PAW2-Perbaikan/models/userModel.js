const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, trim: true, lowercase: true, unique: true, required: true, minlength: 3, maxlength: 40 },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

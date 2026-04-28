const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const schema = new mongoose.Schema({
  name      : { type: String, required: true },
  email     : { type: String, required: true, unique: true, lowercase: true },
  password  : { type: String, required: true },
  role      : { type: String, default: 'admin' },
  createdAt : { type: Date, default: Date.now }
});

schema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

schema.methods.matchPassword = async function(entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('Admin', schema);
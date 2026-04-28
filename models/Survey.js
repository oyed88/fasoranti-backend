const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  name       : { type: String, required: true },
  phone      : { type: String },
  age        : { type: String, required: true },
  gender     : { type: String, required: true },
  lga        : { type: String, required: true },
  ward       : { type: String },
  occupation : { type: String, required: true },
  support    : { type: String, required: true },
  topIssue   : { type: String, required: true },
  rating     : { type: Number, required: true, min: 1, max: 5 },
  comment    : { type: String },
  sentiment  : { type: String, default: 'neutral' },
  createdAt  : { type: Date, default: Date.now }
});

schema.pre('save', function(next) {
  const pos = ['Strongly Support', 'Support'];
  const neg = ['Oppose', 'Strongly Oppose'];
  if (pos.includes(this.support))      this.sentiment = 'positive';
  else if (neg.includes(this.support)) this.sentiment = 'negative';
  else                                 this.sentiment = 'neutral';
  next();
});

module.exports = mongoose.model('Survey', schema);
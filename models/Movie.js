const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  genre: {
    type: String,
    required: true,
    trim: true
  },
  releaseYear: {
    type: Number,
    required: true,
    min: 1900,
    max: new Date().getFullYear() + 5
  },
  durationMins: {
    type: Number,
    required: true,
    min: 1
  }
}, {
  timestamps: true,
  _id: false // Disable auto _id generation since we're using custom _id
});

// Indexes for better performance
movieSchema.index({ genre: 1 });
movieSchema.index({ releaseYear: 1 });
movieSchema.index({ title: 1 });

module.exports = mongoose.model('Movie', movieSchema);

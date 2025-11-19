const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  movieId: {
    type: String,
    required: true,
    ref: 'Movie'
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  seats: {
    type: Number,
    required: true,
    min: 1,
    max: 10 // Maximum 10 seats per booking
  },
  status: {
    type: String,
    required: true,
    enum: ['Booked', 'Cancelled'],
    default: 'Booked'
  }
}, {
  timestamps: true,
  _id: false // Disable auto _id generation since we're using custom _id
});

// Indexes for better performance
bookingSchema.index({ userId: 1 });
bookingSchema.index({ movieId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ bookingDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);

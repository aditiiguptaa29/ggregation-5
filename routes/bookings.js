const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const Movie = require('../models/Movie');

// POST /bookings - Create a booking (only for existing users & movies)
router.post('/', async (req, res) => {
  try {
    const { _id, userId, movieId, bookingDate, seats, status } = req.body;

    // Validation
    if (!_id || !userId || !movieId || !seats) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Required fields: _id, userId, movieId, seats'
      });
    }

    // Check if booking already exists
    const existingBooking = await Booking.findById(_id);
    if (existingBooking) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Booking with this ID already exists'
      });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'User not found. Please ensure the user exists.'
      });
    }

    // Verify movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Movie not found. Please ensure the movie exists.'
      });
    }

    // Create new booking
    const bookingData = {
      _id,
      userId,
      movieId,
      seats,
      status: status || 'Booked'
    };

    // Add bookingDate if provided
    if (bookingDate) {
      bookingData.bookingDate = new Date(bookingDate);
    }

    const booking = new Booking(bookingData);
    const savedBooking = await booking.save();

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: savedBooking
    });

  } catch (error) {
    console.error('Error creating booking:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create booking'
    });
  }
});

// GET /bookings - Get all bookings (bonus route)
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });

  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch bookings'
    });
  }
});

// PUT /bookings/:id/cancel - Cancel a booking (bonus route)
router.put('/:id/cancel', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Booking not found'
      });
    }

    if (booking.status === 'Cancelled') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Booking is already cancelled'
      });
    }

    booking.status = 'Cancelled';
    const updatedBooking = await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: updatedBooking
    });

  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to cancel booking'
    });
  }
});

module.exports = router;

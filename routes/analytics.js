const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const User = require('../models/User');

// Route 1: /analytics/movie-bookings
// Get total bookings and total seats booked per movie
router.get('/movie-bookings', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      {
        $group: {
          _id: '$movieId',
          totalBookings: { $sum: 1 },
          totalSeatsBooked: { $sum: '$seats' },
          activeBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Booked'] }, 1, 0] }
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] }
          },
          activeSeats: {
            $sum: { $cond: [{ $eq: ['$status', 'Booked'] }, '$seats', 0] }
          }
        }
      },
      {
        $lookup: {
          from: 'movies',
          localField: '_id',
          foreignField: '_id',
          as: 'movie'
        }
      },
      {
        $unwind: '$movie'
      },
      {
        $project: {
          _id: 0,
          movieId: '$_id',
          movieTitle: '$movie.title',
          genre: '$movie.genre',
          releaseYear: '$movie.releaseYear',
          durationMins: '$movie.durationMins',
          totalBookings: 1,
          totalSeatsBooked: 1,
          activeBookings: 1,
          cancelledBookings: 1,
          activeSeats: 1,
          bookingRate: {
            $round: [
              { $multiply: [{ $divide: ['$activeBookings', '$totalBookings'] }, 100] },
              2
            ]
          }
        }
      },
      {
        $sort: { totalSeatsBooked: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      message: 'Movie bookings analytics retrieved successfully',
      count: result.length,
      data: result
    });

  } catch (error) {
    console.error('Error in movie-bookings analytics:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve movie booking analytics'
    });
  }
});

// Route 2: /analytics/user-bookings
// Get booking history for each user with movie titles
router.get('/user-bookings', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: '_id',
          as: 'movie'
        }
      },
      {
        $unwind: '$movie'
      },
      {
        $group: {
          _id: '$userId',
          userName: { $first: '$user.name' },
          userEmail: { $first: '$user.email' },
          joinedAt: { $first: '$user.joinedAt' },
          totalBookings: { $sum: 1 },
          totalSeatsBooked: { $sum: '$seats' },
          activeBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Booked'] }, 1, 0] }
          },
          bookingHistory: {
            $push: {
              bookingId: '$_id',
              movieTitle: '$movie.title',
              genre: '$movie.genre',
              seats: '$seats',
              bookingDate: '$bookingDate',
              status: '$status'
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          userName: 1,
          userEmail: 1,
          joinedAt: 1,
          totalBookings: 1,
          totalSeatsBooked: 1,
          activeBookings: 1,
          averageSeatsPerBooking: {
            $round: [{ $divide: ['$totalSeatsBooked', '$totalBookings'] }, 2]
          },
          bookingHistory: 1
        }
      },
      {
        $sort: { totalSeatsBooked: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      message: 'User bookings analytics retrieved successfully',
      count: result.length,
      data: result
    });

  } catch (error) {
    console.error('Error in user-bookings analytics:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve user booking analytics'
    });
  }
});

// Route 3: /analytics/top-users
// Get top users by total seats booked
router.get('/top-users', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const result = await Booking.aggregate([
      {
        $group: {
          _id: '$userId',
          totalSeatsBooked: { $sum: '$seats' },
          totalBookings: { $sum: 1 },
          activeBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Booked'] }, 1, 0] }
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] }
          },
          lastBookingDate: { $max: '$bookingDate' },
          firstBookingDate: { $min: '$bookingDate' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          userName: '$user.name',
          userEmail: '$user.email',
          joinedAt: '$user.joinedAt',
          totalSeatsBooked: 1,
          totalBookings: 1,
          activeBookings: 1,
          cancelledBookings: 1,
          lastBookingDate: 1,
          firstBookingDate: 1,
          averageSeatsPerBooking: {
            $round: [{ $divide: ['$totalSeatsBooked', '$totalBookings'] }, 2]
          },
          loyaltyScore: {
            $round: [
              { 
                $multiply: [
                  { $divide: ['$activeBookings', '$totalBookings'] },
                  { $divide: ['$totalSeatsBooked', 10] }
                ]
              },
              2
            ]
          }
        }
      },
      {
        $sort: { totalSeatsBooked: -1 }
      },
      {
        $limit: limit
      }
    ]);

    res.status(200).json({
      success: true,
      message: `Top ${limit} users by seats booked retrieved successfully`,
      count: result.length,
      data: result
    });

  } catch (error) {
    console.error('Error in top-users analytics:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve top users analytics'
    });
  }
});

// Route 4: /analytics/genre-bookings
// Total seats booked per genre
router.get('/genre-bookings', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: '_id',
          as: 'movie'
        }
      },
      {
        $unwind: '$movie'
      },
      {
        $group: {
          _id: '$movie.genre',
          totalSeatsBooked: { $sum: '$seats' },
          totalBookings: { $sum: 1 },
          activeBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Booked'] }, 1, 0] }
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] }
          },
          uniqueMovies: { $addToSet: '$movieId' },
          averageSeatsPerBooking: { $avg: '$seats' },
          movies: {
            $push: {
              movieId: '$movieId',
              title: '$movie.title',
              seats: '$seats',
              status: '$status'
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          genre: '$_id',
          totalSeatsBooked: 1,
          totalBookings: 1,
          activeBookings: 1,
          cancelledBookings: 1,
          uniqueMoviesCount: { $size: '$uniqueMovies' },
          averageSeatsPerBooking: { $round: ['$averageSeatsPerBooking', 2] },
          genrePopularity: {
            $round: [
              { $multiply: [{ $divide: ['$totalSeatsBooked', '$totalBookings'] }, 10] },
              2
            ]
          }
        }
      },
      {
        $sort: { totalSeatsBooked: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      message: 'Genre bookings analytics retrieved successfully',
      count: result.length,
      data: result
    });

  } catch (error) {
    console.error('Error in genre-bookings analytics:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve genre booking analytics'
    });
  }
});

// Route 5: /analytics/active-bookings
// Get all current active ("Booked") bookings with movie and user details
router.get('/active-bookings', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      {
        $match: { status: 'Booked' }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: '_id',
          as: 'movie'
        }
      },
      {
        $unwind: '$movie'
      },
      {
        $project: {
          _id: 0,
          bookingId: '$_id',
          userName: '$user.name',
          userEmail: '$user.email',
          movieTitle: '$movie.title',
          genre: '$movie.genre',
          releaseYear: '$movie.releaseYear',
          durationMins: '$movie.durationMins',
          seats: 1,
          bookingDate: 1,
          daysSinceBooking: {
            $ceil: {
              $divide: [
                { $subtract: ['$$NOW', '$bookingDate'] },
                1000 * 60 * 60 * 24
              ]
            }
          }
        }
      },
      {
        $sort: { bookingDate: -1 }
      }
    ]);

    // Calculate summary statistics
    const summary = {
      totalActiveBookings: result.length,
      totalActiveSeats: result.reduce((sum, booking) => sum + booking.seats, 0),
      averageSeatsPerBooking: result.length > 0 ? 
        Math.round((result.reduce((sum, booking) => sum + booking.seats, 0) / result.length) * 100) / 100 : 0
    };

    res.status(200).json({
      success: true,
      message: 'Active bookings analytics retrieved successfully',
      summary,
      count: result.length,
      data: result
    });

  } catch (error) {
    console.error('Error in active-bookings analytics:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve active bookings analytics'
    });
  }
});

// Bonus Route: /analytics/dashboard
// Comprehensive dashboard analytics
router.get('/dashboard', async (req, res) => {
  try {
    const [movieStats, userStats, bookingStats, genreStats] = await Promise.all([
      // Movie statistics
      Movie.aggregate([
        {
          $group: {
            _id: null,
            totalMovies: { $sum: 1 },
            genres: { $addToSet: '$genre' },
            averageDuration: { $avg: '$durationMins' },
            oldestMovie: { $min: '$releaseYear' },
            newestMovie: { $max: '$releaseYear' }
          }
        }
      ]),

      // User statistics
      User.aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            averageMembershipDays: {
              $avg: {
                $divide: [
                  { $subtract: ['$$NOW', '$joinedAt'] },
                  1000 * 60 * 60 * 24
                ]
              }
            }
          }
        }
      ]),

      // Booking statistics
      Booking.aggregate([
        {
          $group: {
            _id: null,
            totalBookings: { $sum: 1 },
            totalSeats: { $sum: '$seats' },
            activeBookings: {
              $sum: { $cond: [{ $eq: ['$status', 'Booked'] }, 1, 0] }
            },
            cancelledBookings: {
              $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] }
            },
            averageSeatsPerBooking: { $avg: '$seats' }
          }
        }
      ]),

      // Genre popularity
      Booking.aggregate([
        {
          $lookup: {
            from: 'movies',
            localField: 'movieId',
            foreignField: '_id',
            as: 'movie'
          }
        },
        {
          $unwind: '$movie'
        },
        {
          $group: {
            _id: '$movie.genre',
            bookings: { $sum: 1 },
            seats: { $sum: '$seats' }
          }
        },
        {
          $sort: { seats: -1 }
        },
        {
          $limit: 5
        }
      ])
    ]);

    const dashboard = {
      movies: movieStats[0] || { totalMovies: 0, genres: [], averageDuration: 0 },
      users: userStats[0] || { totalUsers: 0, averageMembershipDays: 0 },
      bookings: bookingStats[0] || { 
        totalBookings: 0, 
        totalSeats: 0, 
        activeBookings: 0, 
        cancelledBookings: 0,
        averageSeatsPerBooking: 0 
      },
      topGenres: genreStats
    };

    // Calculate additional metrics
    if (dashboard.bookings.totalBookings > 0) {
      dashboard.bookings.cancellationRate = Math.round(
        (dashboard.bookings.cancelledBookings / dashboard.bookings.totalBookings) * 100 * 100
      ) / 100;
    }

    res.status(200).json({
      success: true,
      message: 'Dashboard analytics retrieved successfully',
      data: dashboard
    });

  } catch (error) {
    console.error('Error in dashboard analytics:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve dashboard analytics'
    });
  }
});

module.exports = router;

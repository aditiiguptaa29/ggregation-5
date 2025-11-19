const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');

// POST /movies - Create a movie document
router.post('/', async (req, res) => {
  try {
    const { _id, title, genre, releaseYear, durationMins } = req.body;

    // Validation
    if (!_id || !title || !genre || !releaseYear || !durationMins) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'All fields are required: _id, title, genre, releaseYear, durationMins'
      });
    }

    // Check if movie already exists
    const existingMovie = await Movie.findById(_id);
    if (existingMovie) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Movie with this ID already exists'
      });
    }

    // Create new movie
    const movie = new Movie({
      _id,
      title,
      genre,
      releaseYear,
      durationMins
    });

    const savedMovie = await movie.save();

    res.status(201).json({
      success: true,
      message: 'Movie created successfully',
      data: savedMovie
    });

  } catch (error) {
    console.error('Error creating movie:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create movie'
    });
  }
});

// GET /movies - Get all movies (bonus route)
router.get('/', async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: movies.length,
      data: movies
    });

  } catch (error) {
    console.error('Error fetching movies:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch movies'
    });
  }
});

// GET /movies/:id - Get movie by ID (bonus route)
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    
    if (!movie) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Movie not found'
      });
    }

    res.status(200).json({
      success: true,
      data: movie
    });

  } catch (error) {
    console.error('Error fetching movie:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch movie'
    });
  }
});

module.exports = router;

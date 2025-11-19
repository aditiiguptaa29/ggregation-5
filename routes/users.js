const express = require('express');
const router = express.Router();
const User = require('../models/User');

// POST /users - Register a user
router.post('/', async (req, res) => {
  try {
    const { _id, name, email, joinedAt } = req.body;

    // Validation
    if (!_id || !name || !email) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Required fields: _id, name, email'
      });
    }

    // Check if user already exists
    const existingUser = await User.findById(_id);
    if (existingUser) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'User with this ID already exists'
      });
    }

    // Check if email already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'User with this email already exists'
      });
    }

    // Create new user
    const userData = {
      _id,
      name,
      email
    };

    // Add joinedAt if provided
    if (joinedAt) {
      userData.joinedAt = new Date(joinedAt);
    }

    const user = new User(userData);
    const savedUser = await user.save();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: savedUser
    });

  } catch (error) {
    console.error('Error creating user:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.message
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        error: 'Duplicate Error',
        message: 'Email already exists'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to register user'
    });
  }
});

// GET /users - Get all users (bonus route)
router.get('/', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch users'
    });
  }
});

// GET /users/:id - Get user by ID (bonus route)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch user'
    });
  }
});

module.exports = router;

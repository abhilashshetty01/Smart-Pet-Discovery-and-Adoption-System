const User = require('../models/userModel');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.getAll();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.registerUser = async (req, res) => {
  try {
    const { Email } = req.body;
    
    // Check if user already exists with this email
    const existingUser = await User.getByEmail(Email);
    if (existingUser) {
      return res.status(400).json({ 
        message: 'Email already registered', 
        user: existingUser // return the existing user so frontend can auto-fill or use it
      });
    }

    const newUserId = await User.create(req.body);
    res.status(201).json({ 
      message: 'User registered successfully', 
      userId: newUserId 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

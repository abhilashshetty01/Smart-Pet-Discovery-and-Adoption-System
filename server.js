const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const petRoutes = require('./routes/petRoutes');
const userRoutes = require('./routes/userRoutes');
const adoptionRoutes = require('./routes/adoptionRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static frontend files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/pets', petRoutes);
app.use('/api/users', userRoutes);
app.use('/api/adoptions', adoptionRoutes);

// Catch-all route to serve the index.html for undefined frontend paths (single-page application feel)
app.get('*', (req, res, next) => {
  // If request is for an API, skip to error/not-found handler
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'An internal server error occurred!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  Pet Adoption Management System API Server`);
  console.log(`  Running on: http://localhost:${PORT}`);
  console.log(`==================================================`);
});

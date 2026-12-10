const express = require('express');
const router = express.Router();
const adoptionController = require('../controllers/adoptionController');

router.get('/', adoptionController.getAdoptions);
router.post('/', adoptionController.createAdoption);

module.exports = router;

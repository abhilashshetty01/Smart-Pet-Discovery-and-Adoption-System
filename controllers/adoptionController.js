const Adoption = require('../models/adoptionModel');

exports.getAdoptions = async (req, res) => {
  try {
    const adoptions = await Adoption.getAll();
    res.status(200).json(adoptions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createAdoption = async (req, res) => {
  try {
    const { UserID, PetID, AdoptionDate } = req.body;
    if (!UserID || !PetID) {
      return res.status(400).json({ message: 'UserID and PetID are required' });
    }

    const adoptionId = await Adoption.create({
      UserID,
      PetID,
      AdoptionDate: AdoptionDate || new Date()
    });

    res.status(201).json({
      message: 'Adoption process completed successfully!',
      adoptionId: adoptionId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

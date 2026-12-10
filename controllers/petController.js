const Pet = require('../models/petModel');
const Shelter = require('../models/shelterModel');

exports.getPets = async (req, res) => {
  try {
    const filters = {
      search: req.query.search || '',
      species: req.query.species || 'All',
      status: req.query.status || 'All',
      age: req.query.age || 'All'
    };
    const pets = await Pet.getAll(filters);
    res.status(200).json(pets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPetById = async (req, res) => {
  try {
    const pet = await Pet.getById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    res.status(200).json(pet);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createPet = async (req, res) => {
  try {
    const newPetId = await Pet.create(req.body);
    res.status(201).json({ message: 'Pet created successfully', petId: newPetId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updatePet = async (req, res) => {
  try {
    const success = await Pet.update(req.params.id, req.body);
    if (success) {
      res.status(200).json({ message: 'Pet updated successfully' });
    } else {
      res.status(404).json({ message: 'Pet not found or no changes made' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deletePet = async (req, res) => {
  try {
    const success = await Pet.delete(req.params.id);
    if (success) {
      res.status(200).json({ message: 'Pet deleted successfully' });
    } else {
      res.status(404).json({ message: 'Pet not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const stats = await Pet.getStats();
    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Shelter helper inside petController to simplify API
exports.getShelters = async (req, res) => {
  try {
    const shelters = await Shelter.getAll();
    res.status(200).json(shelters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

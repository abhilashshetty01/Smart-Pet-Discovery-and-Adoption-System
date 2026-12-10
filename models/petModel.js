const db = require('../db/connection');

class Pet {
  // Get all pets with optional filters (search, species, age, status)
  static async getAll(filters = {}) {
    let query = `
      SELECT p.*, s.ShelterName, s.Location as ShelterLocation
      FROM Pets p
      LEFT JOIN PetShelter ps ON p.PetID = ps.PetID
      LEFT JOIN Shelters s ON ps.ShelterID = s.ShelterID
      WHERE 1=1
    `;
    const params = [];

    if (filters.search) {
      query += ` AND (p.PetName LIKE ? OR p.Breed LIKE ? OR p.Species LIKE ?)`;
      const searchWildcard = `%${filters.search}%`;
      params.push(searchWildcard, searchWildcard, searchWildcard);
    }

    if (filters.species && filters.species !== 'All') {
      query += ` AND p.Species = ?`;
      params.push(filters.species);
    }

    if (filters.status && filters.status !== 'All') {
      query += ` AND p.Status = ?`;
      params.push(filters.status);
    }

    if (filters.age && filters.age !== 'All') {
      if (filters.age === 'Puppy/Kitten' || filters.age === 'Young') {
        query += ` AND p.Age <= 1`;
      } else if (filters.age === 'Adult') {
        query += ` AND p.Age > 1 AND p.Age <= 5`;
      } else if (filters.age === 'Senior') {
        query += ` AND p.Age > 5`;
      }
    }

    query += ` ORDER BY p.PetID DESC`;
    const [rows] = await db.query(query, params);
    return rows;
  }

  // Get pet by ID with shelter info
  static async getById(id) {
    const query = `
      SELECT p.*, s.ShelterID, s.ShelterName, s.Location as ShelterLocation, s.ContactNumber as ShelterContact
      FROM Pets p
      LEFT JOIN PetShelter ps ON p.PetID = ps.PetID
      LEFT JOIN Shelters s ON ps.ShelterID = s.ShelterID
      WHERE p.PetID = ?
    `;
    const [rows] = await db.query(query, [id]);
    return rows[0];
  }

  // Create pet and link to shelter
  static async create(petData) {
    const { PetName, Species, Breed, Age, Gender, VaccinationStatus, Description, ImageURL, Status, ShelterID } = petData;
    
    // Start connection from pool to run transactions if needed, or simple queries
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const insertPetQuery = `
        INSERT INTO Pets (PetName, Species, Breed, Age, Gender, VaccinationStatus, Description, ImageURL, Status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const [result] = await conn.query(insertPetQuery, [
        PetName, Species, Breed, Age, Gender, VaccinationStatus, Description, ImageURL || 'default_pet.jpg', Status || 'Available'
      ]);
      const newPetId = result.insertId;

      if (ShelterID) {
        const insertPetShelterQuery = `
          INSERT INTO PetShelter (PetID, ShelterID)
          VALUES (?, ?)
        `;
        await conn.query(insertPetShelterQuery, [newPetId, ShelterID]);
      }

      await conn.commit();
      return newPetId;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  // Update pet details and optionally shelter association
  static async update(id, petData) {
    const { PetName, Species, Breed, Age, Gender, VaccinationStatus, Description, ImageURL, Status, ShelterID } = petData;
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const updatePetQuery = `
        UPDATE Pets 
        SET PetName = ?, Species = ?, Breed = ?, Age = ?, Gender = ?, VaccinationStatus = ?, Description = ?, ImageURL = ?, Status = ?
        WHERE PetID = ?
      `;
      await conn.query(updatePetQuery, [
        PetName, Species, Breed, Age, Gender, VaccinationStatus, Description, ImageURL, Status, id
      ]);

      if (ShelterID) {
        // Delete existing association and add new one
        await conn.query(`DELETE FROM PetShelter WHERE PetID = ?`, [id]);
        await conn.query(`INSERT INTO PetShelter (PetID, ShelterID) VALUES (?, ?)`, [id, ShelterID]);
      }

      await conn.commit();
      return true;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  // Delete pet
  static async delete(id) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      
      // Delete relationships first due to FK constraints
      await conn.query(`DELETE FROM PetShelter WHERE PetID = ?`, [id]);
      // Note: Adoptions table has FK constraint. If pet is adopted, we can keep it but maybe delete is not allowed or cascades.
      // For mini-project, we can delete the adoptions of this pet first or let it fail/cascade.
      // Let's delete the adoptions of this pet too just in case.
      await conn.query(`DELETE FROM Adoptions WHERE PetID = ?`, [id]);
      
      const [result] = await conn.query(`DELETE FROM Pets WHERE PetID = ?`, [id]);
      
      await conn.commit();
      return result.affectedRows > 0;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  // Get statistics
  static async getStats() {
    const queries = {
      totalPets: 'SELECT COUNT(*) as count FROM Pets',
      availablePets: "SELECT COUNT(*) as count FROM Pets WHERE Status = 'Available'",
      adoptedPets: "SELECT COUNT(*) as count FROM Pets WHERE Status = 'Adopted'",
      totalAdopters: 'SELECT COUNT(*) as count FROM Users'
    };

    const [totalRes] = await db.query(queries.totalPets);
    const [availRes] = await db.query(queries.availablePets);
    const [adoptRes] = await db.query(queries.adoptedPets);
    const [adopterRes] = await db.query(queries.totalAdopters);

    return {
      totalPets: totalRes[0].count,
      availablePets: availRes[0].count,
      adoptedPets: adoptRes[0].count,
      totalAdopters: adopterRes[0].count
    };
  }
}

module.exports = Pet;

const db = require('../db/connection');

class Adoption {
  static async getAll() {
    const query = `
      SELECT 
        a.AdoptionID, 
        a.AdoptionDate,
        u.UserID,
        u.Name as AdopterName, 
        u.Email as AdopterEmail, 
        u.Phone as AdopterPhone,
        p.PetID,
        p.PetName, 
        p.Species, 
        p.Breed, 
        p.ImageURL
      FROM Adoptions a
      JOIN Users u ON a.UserID = u.UserID
      JOIN Pets p ON a.PetID = p.PetID
      ORDER BY a.AdoptionDate DESC, a.AdoptionID DESC
    `;
    const [rows] = await db.query(query);
    return rows;
  }

  static async create(adoptionData) {
    const { UserID, PetID, AdoptionDate } = adoptionData;
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      // Check if pet is available
      const [petRows] = await conn.query('SELECT Status FROM Pets WHERE PetID = ?', [PetID]);
      if (petRows.length === 0) {
        throw new Error('Pet not found');
      }
      if (petRows[0].Status !== 'Available') {
        throw new Error('Pet is not available for adoption');
      }

      // Insert adoption record
      const insertQuery = `
        INSERT INTO Adoptions (UserID, PetID, AdoptionDate)
        VALUES (?, ?, ?)
      `;
      const [result] = await conn.query(insertQuery, [UserID, PetID, AdoptionDate || new Date()]);
      const adoptionId = result.insertId;

      // Update pet status to Adopted
      const updatePetQuery = `
        UPDATE Pets 
        SET Status = 'Adopted'
        WHERE PetID = ?
      `;
      await conn.query(updatePetQuery, [PetID]);

      await conn.commit();
      return adoptionId;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}

module.exports = Adoption;

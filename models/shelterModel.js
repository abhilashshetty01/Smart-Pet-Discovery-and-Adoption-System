const db = require('../db/connection');

class Shelter {
  static async getAll() {
    const [rows] = await db.query('SELECT * FROM Shelters ORDER BY ShelterName');
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.query('SELECT * FROM Shelters WHERE ShelterID = ?', [id]);
    return rows[0];
  }

  static async create(shelterData) {
    const { ShelterName, Location, ContactNumber } = shelterData;
    const query = `
      INSERT INTO Shelters (ShelterName, Location, ContactNumber)
      VALUES (?, ?, ?)
    `;
    const [result] = await db.query(query, [ShelterName, Location, ContactNumber]);
    return result.insertId;
  }
}

module.exports = Shelter;

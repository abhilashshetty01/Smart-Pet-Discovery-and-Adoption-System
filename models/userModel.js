const db = require('../db/connection');

class User {
  static async getAll() {
    const query = `
      SELECT 
        u.UserID, 
        u.Name, 
        u.Email, 
        u.Phone, 
        u.Address, 
        COUNT(a.AdoptionID) AS AdoptionCount,
        GROUP_CONCAT(p.PetName SEPARATOR ', ') AS AdoptedPets
      FROM Users u
      LEFT JOIN Adoptions a ON u.UserID = a.UserID
      LEFT JOIN Pets p ON a.PetID = p.PetID
      GROUP BY u.UserID
      ORDER BY u.UserID DESC
    `;
    const [rows] = await db.query(query);
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.query('SELECT * FROM Users WHERE UserID = ?', [id]);
    return rows[0];
  }

  static async getByEmail(email) {
    const [rows] = await db.query('SELECT * FROM Users WHERE Email = ?', [email]);
    return rows[0];
  }

  static async create(userData) {
    const { Name, Email, Phone, Address } = userData;
    const query = `
      INSERT INTO Users (Name, Email, Phone, Address)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [Name, Email, Phone, Address]);
    return result.insertId;
  }
}

module.exports = User;

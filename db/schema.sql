-- ==================================================
-- DATABASE SETUP SCRIPT FOR PET ADOPTION SYSTEM
-- DBMS MINI-PROJECT
-- ==================================================

-- Create Database if not exists
CREATE DATABASE IF NOT EXISTS pet_adoption_db;
USE pet_adoption_db;

-- ==================================================
-- 1. DROP TABLES (for clean initialization)
-- ==================================================
DROP TABLE IF EXISTS PetShelter;
DROP TABLE IF EXISTS Adoptions;
DROP TABLE IF EXISTS Shelters;
DROP TABLE IF EXISTS Pets;
DROP TABLE IF EXISTS Users;

-- ==================================================
-- 2. CREATE TABLES WITH PRIMARY KEYS
-- ==================================================

-- Users Table (Adopters)
CREATE TABLE Users (
    UserID INT AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) NOT NULL UNIQUE,
    Phone VARCHAR(15) NOT NULL,
    Address TEXT NOT NULL,
    PRIMARY KEY (UserID)
);

-- Pets Table
CREATE TABLE Pets (
    PetID INT AUTO_INCREMENT,
    PetName VARCHAR(50) NOT NULL,
    Species VARCHAR(50) NOT NULL,
    Breed VARCHAR(50) NOT NULL,
    Age INT NOT NULL,
    Gender VARCHAR(10) NOT NULL,
    VaccinationStatus VARCHAR(50) DEFAULT 'Not Vaccinated',
    Description TEXT,
    ImageURL VARCHAR(255) DEFAULT 'default_pet.jpg',
    Status VARCHAR(20) DEFAULT 'Available',
    PRIMARY KEY (PetID)
);

-- Shelters Table
CREATE TABLE Shelters (
    ShelterID INT AUTO_INCREMENT,
    ShelterName VARCHAR(100) NOT NULL,
    Location VARCHAR(150) NOT NULL,
    ContactNumber VARCHAR(15) NOT NULL,
    PRIMARY KEY (ShelterID)
);

-- Adoptions Table (Transaction table linking Users and Pets)
CREATE TABLE Adoptions (
    AdoptionID INT AUTO_INCREMENT,
    UserID INT NOT NULL,
    PetID INT NOT NULL,
    AdoptionDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (AdoptionID)
);

-- PetShelter Table (Intersection table linking Pets and Shelters)
CREATE TABLE PetShelter (
    PetID INT NOT NULL,
    ShelterID INT NOT NULL,
    PRIMARY KEY (PetID, ShelterID)
);

-- ==================================================
-- 3. ADD FOREIGN KEY CONSTRAINTS (ALTER TABLE)
-- ==================================================

-- Adoptions Foreign Keys
ALTER TABLE Adoptions
ADD CONSTRAINT FK_Adoptions_Users
FOREIGN KEY (UserID) REFERENCES Users(UserID)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE Adoptions
ADD CONSTRAINT FK_Adoptions_Pets
FOREIGN KEY (PetID) REFERENCES Pets(PetID)
ON DELETE CASCADE
ON UPDATE CASCADE;

-- PetShelter Foreign Keys
ALTER TABLE PetShelter
ADD CONSTRAINT FK_PetShelter_Pets
FOREIGN KEY (PetID) REFERENCES Pets(PetID)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE PetShelter
ADD CONSTRAINT FK_PetShelter_Shelters
FOREIGN KEY (ShelterID) REFERENCES Shelters(ShelterID)
ON DELETE CASCADE
ON UPDATE CASCADE;

-- ==================================================
-- 4. INSERT SAMPLE SEED DATA
-- ==================================================

-- Inserting Shelters
INSERT INTO Shelters (ShelterName, Location, ContactNumber) VALUES
('Happy Tails Shelter', '123 Bark Avenue, Dogtown', '555-0192'),
('Paws & Claws Sanctuary', '456 Purr Lane, Kittensville', '555-0143'),
('Safe Haven Rescues', '789 Haven Road, Greenfields', '555-0187');

-- Inserting Pets (Available and Adopted)
INSERT INTO Pets (PetName, Species, Breed, Age, Gender, VaccinationStatus, Description, ImageURL, Status) VALUES
('Max', 'Dog', 'Golden Retriever', 2, 'Male', 'Fully Vaccinated', 'Friendly, energetic Golden Retriever who loves kids and outdoor activities.', 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=600', 'Available'),
('Bella', 'Dog', 'Poodle', 1, 'Female', 'Partially Vaccinated', 'Intelligent and playful young Poodle, hypoallergenic and easy to train.', 'https://images.unsplash.com/photo-1598133894008-61f7fdb8cc3a?auto=format&fit=crop&q=80&w=600', 'Available'),
('Luna', 'Cat', 'Siamese', 3, 'Female', 'Fully Vaccinated', 'Affectionate and vocal Siamese cat, loves to curl up in your lap.', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=600', 'Available'),
('Charlie', 'Dog', 'Beagle', 4, 'Male', 'Fully Vaccinated', 'Gentle, curious scent hound. Great with other dogs and very loyal.', 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&q=80&w=600', 'Adopted'),
('Milo', 'Cat', 'Tabby', 1, 'Male', 'Not Vaccinated', 'Playful tabby kitten, full of curiosity and loves climbing cat trees.', 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=600', 'Available'),
('Rocky', 'Dog', 'German Shepherd', 5, 'Male', 'Fully Vaccinated', 'Protective, intelligent, and highly trained. Best suited for an active household.', 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&q=80&w=600', 'Available'),
('Daisy', 'Rabbit', 'Angora', 1, 'Female', 'Fully Vaccinated', 'Fluffy Angora rabbit, very calm and loves chewing fresh lettuce.', 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=600', 'Available');

-- Link Pets to Shelters
INSERT INTO PetShelter (PetID, ShelterID) VALUES
(1, 1), -- Max in Happy Tails
(2, 1), -- Bella in Happy Tails
(3, 2), -- Luna in Paws & Claws
(4, 3), -- Charlie in Safe Haven
(5, 2), -- Milo in Paws & Claws
(6, 3), -- Rocky in Safe Haven
(7, 1); -- Daisy in Happy Tails

-- Inserting Adopters (Users)
INSERT INTO Users (Name, Email, Phone, Address) VALUES
('John Doe', 'john.doe@example.com', '555-1234', '12 Maple Street, Springfield'),
('Jane Smith', 'jane.smith@example.com', '555-5678', '45 Oak Lane, Shelbyville'),
('Alice Johnson', 'alice.j@example.com', '555-9012', '78 Pine Road, Capital City');

-- Insert Adoptions (Charlie was adopted by John Doe)
INSERT INTO Adoptions (UserID, PetID, AdoptionDate) VALUES
(1, 4, '2026-05-15 14:30:00');

-- ==================================================
-- 5. SAMPLE SELECT & COMPLEX QUERIES FOR DBMS VIVA/REPORT
-- ==================================================

-- A. Simple SELECT
-- View all available pets
SELECT * FROM Pets WHERE Status = 'Available';

-- B. JOIN Query (Adoption history with details of Adopter, Pet, and Shelter)
-- Retrieve detailed adoption history
SELECT 
    a.AdoptionID,
    a.AdoptionDate,
    u.Name AS AdopterName,
    u.Email AS AdopterEmail,
    p.PetName,
    p.Species,
    s.ShelterName
FROM Adoptions a
INNER JOIN Users u ON a.UserID = u.UserID
INNER JOIN Pets p ON a.PetID = p.PetID
LEFT JOIN PetShelter ps ON p.PetID = ps.PetID
LEFT JOIN Shelters s ON ps.ShelterID = s.ShelterID;

-- C. GROUP BY & Aggregate Query
-- Number of pets in each species
SELECT Species, COUNT(*) AS TotalCount
FROM Pets
GROUP BY Species;

-- D. GROUP BY, JOIN & Aggregate Query
-- Number of pets hosted in each shelter
SELECT s.ShelterName, COUNT(ps.PetID) AS PetCount
FROM Shelters s
LEFT JOIN PetShelter ps ON s.ShelterID = ps.ShelterID
GROUP BY s.ShelterID, s.ShelterName;

-- E. Nested/Subquery
-- Find pets that have not been adopted yet (should equal Available status check but using subquery style)
SELECT PetName, Species, Breed 
FROM Pets 
WHERE PetID NOT IN (SELECT PetID FROM Adoptions);

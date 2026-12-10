# DBMS Mini-Project Report: Pet Adoption Management System

This document provides a comprehensive report of the **Pet Adoption Management System** suitable for a college database management system mini-project submission.

---

## 1. Project Overview

### 1.1 Problem Statement
Animal shelters manage dozens of rescued animals daily while coordinating with prospective adopters. Traditional record-keeping methods (paper logs or unorganized spreadsheets) lead to critical data entry errors, lost contact records, duplicate adoption requests, and a lack of transparency regarding animal health and vaccine statuses. 

The **Pet Adoption Management System (PawsAdopt)** addresses this by establishing a centralized, relational database system. It bridges the gap between shelters and adopters, managing pet profiles, shelter locations, and adopter registrations, while keeping an immutable log of adoption transactions.

### 1.2 Objectives
* **Data Integration:** Consolidate records of rescued pets, shelters, adopters, and historical transactions.
* **Transactional Integrity:** Guarantee that when a pet is adopted, its status changes to "Adopted" atomically using MySQL database transactions.
* **Search and Accessibility:** Provide real-time searching and filtering of available pets by breed, species, age, and availability.
* **Security & Administration:** Enable administrative staff to add, update, and remove pet listings securely from a dedicated portal.
* **Academic Demonstrability:** Show practical application of 3NF normalization, foreign key constraints with referential actions, aggregate functions, and multi-table JOINs.

### 1.3 Scope
The system handles:
1. **Public Cataloging:** Visitors can view available animals, query pets with specific attributes, and browse shelter contacts.
2. **Registration:** Adopters can register their profiles (Name, Email, Phone, Address).
3. **Transaction Processing:** Log adoptions, preventing already-adopted pets from being selected again.
4. **CRUD Control:** Complete administrative dashboard to perform Create, Read, Update, and Delete operations on the `Pets` dataset.

---

## 2. Database Design & Relational Schema

### 2.1 Entity Relationship (ER) Diagram (Text Format)

```
       +------------------+                    +------------------+
       |      USERS       |                    |     SHELTERS     |
       +------------------+                    +------------------+
       | UserID (PK)      |                    | ShelterID (PK)   |
       | Name             |                    | ShelterName      |
       | Email (Unique)   |                    | Location         |
       | Phone            |                    | ContactNumber    |
       +--------+---------+                             |
                | (1)                                   | (1)
                |                                       |
                | has                                   | houses
                |                                       |
                | (M)                                   | (M)
       +--------v---------+                    +--------v---------+
       |    ADOPTIONS     |                    |    PETSHELTER    |
       +------------------+                    +------------------+
       | AdoptionID (PK)  |                    | PetID (FK, PK)   |
       | UserID (FK)      |                    | ShelterID(FK, PK)|
       | PetID (FK)       |                    +--------+---------+
       | AdoptionDate     |                             |
       +--------^---------+                             | (M)
                |                                       |
                | (1)                                   | has
                |                                       |
                | is for                                | (1)
                |                              +--------v---------+
                +------------------------------+       PETS       |
                                               +------------------+
                                               | PetID (PK)       |
                                               | PetName          |
                                               | Species          |
                                               | Breed            |
                                               | Age              |
                                               | Gender           |
                                               | VaccinationStatus|
                                               | Description      |
                                               | ImageURL         |
                                               | Status           |
                                               +------------------+
```

### 2.2 Relational Schema
* **Users** (<u>UserID</u>, Name, Email, Phone, Address)
* **Pets** (<u>PetID</u>, PetName, Species, Breed, Age, Gender, VaccinationStatus, Description, ImageURL, Status)
* **Shelters** (<u>ShelterID</u>, ShelterName, Location, ContactNumber)
* **Adoptions** (<u>AdoptionID</u>, *UserID*, *PetID*, AdoptionDate)
  * *Foreign Key:* `UserID` references `Users(UserID)` ON DELETE CASCADE
  * *Foreign Key:* `PetID` references `Pets(PetID)` ON DELETE CASCADE
* **PetShelter** (<u>*PetID*, *ShelterID*</u>)
  * *Foreign Key:* `PetID` references `Pets(PetID)` ON DELETE CASCADE
  * *Foreign Key:* `ShelterID` references `Shelters(ShelterID)` ON DELETE CASCADE

### 2.3 Keys Analysis
* **Primary Keys:**
  * `Users`: `UserID`
  * `Pets`: `PetID`
  * `Shelters`: `ShelterID`
  * `Adoptions`: `AdoptionID`
  * `PetShelter`: `(PetID, ShelterID)` (Composite Primary Key)
* **Candidate Keys:**
  * `Users`: `{UserID}`, `{Email}` (Since Email is unique)
  * `Pets`: `{PetID}`
  * `Shelters`: `{ShelterID}`
* **Foreign Keys:**
  * `Adoptions`: `UserID` (points to `Users`), `PetID` (points to `Pets`)
  * `PetShelter`: `PetID` (points to `Pets`), `ShelterID` (points to `Shelters`)

---

## 3. Database Normalization Analysis

### 3.1 Unnormalized Form (UNF)
In an unnormalized single-flat sheet, we would record all fields together, resulting in repeating groups and redundant rows for every animal adopted or shelter assignment:

`FlatSheet [UserID, Name, Email, Phone, Address, PetID, PetName, Species, Breed, Age, Gender, VaccinationStatus, Description, ImageURL, Status, ShelterID, ShelterName, Location, ContactNumber, AdoptionID, AdoptionDate]`

### 3.2 First Normal Form (1NF)
To transition to 1NF:
1. Eliminate repeating groups.
2. Ensure every attribute contains only atomic, single values.
3. Establish a primary key.

In our system, every row contains atomic values (e.g., a single phone number, a single pet status). We represent this split into logical entities (tables) where each cell holds one attribute.

### 3.3 Second Normal Form (2NF)
To transition to 2NF:
1. The table must be in 1NF.
2. Eliminate any **partial dependencies** (meaning no non-prime attribute should depend on a proper subset of a composite candidate key).

*Analysis:* Since all tables except `PetShelter` have single-column primary keys (`UserID`, `PetID`, `ShelterID`, `AdoptionID`), partial dependency is mathematically impossible for them.
For `PetShelter` (composite key `(PetID, ShelterID)`), there are no non-prime attributes in this intersection table. Thus, the system is strictly in **2NF**.

### 3.4 Third Normal Form (3NF)
To transition to 3NF:
1. The table must be in 2NF.
2. Eliminate any **transitive dependencies** (no non-prime attribute should depend on another non-prime attribute; they must only depend on the primary key).

*Example of Transitive Dependency Violation (if unseparated):*
If we stored shelter details directly inside the `Pets` table:
* `PetID` -> `ShelterID`
* `ShelterID` -> `ShelterName`, `Location`, `ContactNumber`
* Here, `ShelterName` would depend on `ShelterID`, which in turn depends on `PetID`. This is a transitive dependency (`PetID` -> `ShelterName` via `ShelterID`). If a shelter changes its phone number, we would have to update it in multiple pet records (Update Anomaly). If we delete all pets belonging to a shelter, we lose the shelter details entirely (Delete Anomaly).

*3NF Resolution:*
We extracted `Shelters` into its own table with `ShelterID` as the Primary Key. The connection is managed via the intersection table `PetShelter`. Now, every non-prime attribute in our schema depends **only** on the primary key ("the key, the whole key, and nothing but the key"). The database is in **3NF**.

---

## 4. REST API Documentation

### 4.1 Pets Endpoints

* **GET `/api/pets`**
  * *Description:* Retrieve a list of all pets with optional filters.
  * *Query Params (Optional):* `search`, `species`, `age`, `status`
  * *Response Example (200 OK):*
    ```json
    [
      {
        "PetID": 1,
        "PetName": "Max",
        "Species": "Dog",
        "Breed": "Golden Retriever",
        "Age": 2,
        "Gender": "Male",
        "VaccinationStatus": "Fully Vaccinated",
        "Description": "Friendly Golden Retriever.",
        "ImageURL": "https://images.unsplash.com/...jpg",
        "Status": "Available",
        "ShelterName": "Happy Tails Shelter",
        "ShelterLocation": "123 Bark Avenue, Dogtown"
      }
    ]
    ```

* **GET `/api/pets/:id`**
  * *Description:* Retrieve detailed profile of a pet by ID.
  * *Response Example (200 OK):*
    ```json
    {
      "PetID": 1,
      "PetName": "Max",
      "Species": "Dog",
      "Breed": "Golden Retriever",
      "Age": 2,
      "Gender": "Male",
      "VaccinationStatus": "Fully Vaccinated",
      "Description": "Friendly Golden Retriever.",
      "ImageURL": "https://images.unsplash.com/...jpg",
      "Status": "Available",
      "ShelterID": 1,
      "ShelterName": "Happy Tails Shelter",
      "ShelterLocation": "123 Bark Avenue, Dogtown",
      "ShelterContact": "555-0192"
    }
    ```

* **POST `/api/pets`**
  * *Description:* Add a new pet listing and link to a shelter.
  * *Request Body Example:*
    ```json
    {
      "PetName": "Buddy",
      "Species": "Dog",
      "Breed": "Beagle",
      "Age": 1,
      "Gender": "Male",
      "VaccinationStatus": "Fully Vaccinated",
      "Description": "Playful hound puppy.",
      "ImageURL": "https://images.unsplash.com/...jpg",
      "Status": "Available",
      "ShelterID": 1
    }
    ```
  * *Response Example (201 Created):*
    ```json
    {
      "message": "Pet created successfully",
      "petId": 8
    }
    ```

* **PUT `/api/pets/:id`**
  * *Description:* Update details of an existing pet listing.
  * *Response Example (200 OK):*
    ```json
    {
      "message": "Pet updated successfully"
    }
    ```

* **DELETE `/api/pets/:id`**
  * *Description:* Delete a pet listing from the database.
  * *Response Example (200 OK):*
    ```json
    {
      "message": "Pet deleted successfully"
    }
    ```

### 4.2 Users (Adopters) Endpoints

* **GET `/api/users`**
  * *Description:* Retrieve all registered adopters.
  * *Response Example (200 OK):*
    ```json
    [
      {
        "UserID": 1,
        "Name": "John Doe",
        "Email": "john.doe@example.com",
        "Phone": "555-1234",
        "Address": "12 Maple Street, Springfield"
      }
    ]
    ```

* **POST `/api/users`**
  * *Description:* Register a new adopter profile.
  * *Request Body:*
    ```json
    {
      "Name": "Jane Smith",
      "Email": "jane.smith@example.com",
      "Phone": "555-5678",
      "Address": "45 Oak Lane, Shelbyville"
    }
    ```
  * *Response Example (201 Created):*
    ```json
    {
      "message": "User registered successfully",
      "userId": 4
    }
    ```

### 4.3 Adoptions (Transactions) Endpoints

* **GET `/api/adoptions`**
  * *Description:* Fetch all finalized adoption logs (JOIN query output).
  * *Response Example (200 OK):*
    ```json
    [
      {
        "AdoptionID": 1,
        "AdoptionDate": "2026-05-15T09:00:00.000Z",
        "UserID": 1,
        "AdopterName": "John Doe",
        "AdopterEmail": "john.doe@example.com",
        "AdopterPhone": "555-1234",
        "PetID": 4,
        "PetName": "Charlie",
        "Species": "Dog",
        "Breed": "Beagle",
        "ImageURL": "https://images.unsplash.com/...jpg"
      }
    ]
    ```

* **POST `/api/adoptions`**
  * *Description:* Log an adoption transaction (updates pet status to 'Adopted' atomically).
  * *Request Body:*
    ```json
    {
      "UserID": 1,
      "PetID": 1,
      "AdoptionDate": "2026-06-04"
    }
    ```
  * *Response Example (210 Created):*
    ```json
    {
      "message": "Adoption process completed successfully!",
      "adoptionId": 2
    }
    ```

---

## 5. Setup & Installation Guide

### 5.1 Software Prerequisites
1. **Node.js:** Ensure Node.js (version 16 or higher) is installed on your computer. Download from [nodejs.org](https://nodejs.org/).
2. **MySQL Database Server:** Download and install MySQL Server and MySQL Workbench from the [MySQL Community downloads page](https://dev.mysql.com/downloads/installer/).

### 5.2 Database Initialization
1. Launch **MySQL Workbench** or log into your command line database console:
   ```bash
   mysql -u root -p
   ```
2. Open and execute the SQL script located at `db/schema.sql` to create the tables, establish constraints, and load sample data:
   ```sql
   SOURCE db/schema.sql;
   ```
3. Alternatively, copy and paste the contents of `db/schema.sql` directly into a new Query tab in MySQL Workbench and execute (lightning icon).

### 5.3 Backend Server Configuration
1. Navigate to the project directory:
   ```bash
   cd PetAdoptionSystem
   ```
2. Install the required Node.js dependencies defined in `package.json`:
   ```bash
   npm install
   ```
3. Open `db/connection.js` and modify the credentials to match your MySQL database settings:
   ```javascript
   password: 'your_mysql_password', // change to your password
   ```
4. Start the Express server:
   ```bash
   npm start
   ```
   For development auto-restarts, run:
   ```bash
   npm run dev
   ```
5. Open your web browser and navigate to `http://localhost:3000` to interact with the responsive frontend.

---

## 6. Project Viva Questions and Answers

### Q1: What is a Foreign Key, and why did you use `ON DELETE CASCADE`?
**Answer:** A Foreign Key is a field in one table that uniquely identifies a row in another table, establishing referential integrity. In our system, the `PetID` in the `Adoptions` table is a foreign key pointing to `Pets`. We used `ON DELETE CASCADE` so that if a pet record is deleted from the `Pets` table, any associated adoption logs for that pet are automatically deleted. This prevents "orphaned rows" and database reference violations.

### Q2: What is the advantage of using a Database Connection Pool?
**Answer:** In `db/connection.js`, we use `mysql.createPool()`. A connection pool maintains multiple open database connection sockets. When a client requests data, the server borrows an idle connection from the pool and immediately returns it after the query completes. This is much faster than opening and closing a brand new socket connection for every single HTTP request, improving the server's scaling performance.

### Q3: How does your application ensure that database updates don't leave inconsistent data?
**Answer:** We implement **MySQL Transactions** in our models (specifically in `adoptionModel.js` and `petModel.js`). For example, when a user adopts a pet, we must insert a record into `Adoptions` AND update the pet status to 'Adopted' in `Pets`. By wrapping these in `conn.beginTransaction()`, `conn.commit()`, and `conn.rollback()`, we ensure that either *both* queries succeed or *neither* does. This maintains the ACID properties of the database.

### Q4: Why did you separate the Pet-Shelter relationship into a separate table (`PetShelter`)?
**Answer:** If we put shelter details directly inside `Pets`, we would violate 3NF due to transitive dependency (`PetID` -> `ShelterID` -> `ShelterName`). If we put only `ShelterID` directly in `Pets` as a foreign key, it would limit each pet to exactly one shelter (which works in some cases). However, to allow pets to be hosted across multiple foster locations or transfer shelters (M:N relationship), we resolved it using the intersection table `PetShelter`. This keeps the schema flexible and fully normalized.

### Q5: What is the difference between aggregate functions and normal select queries?
**Answer:** Aggregate functions (like `COUNT`, `SUM`, `AVG`) operate on a set of values to return a single summarized result. In our project, we use `COUNT(*)` grouped by `Species` to count how many pets of each type (Dog, Cat, etc.) exist. These are typically paired with the `GROUP BY` clause to categorize metrics.

---

## 7. Future Enhancements
* **Authentication & Authorization:** Add JWT-based login credentials to separate Admin routes from public visitors.
* **Payment Gateway Integration:** Implement a secure payment processor to support adoption fees.
* **Shelter Live-Chat:** Establish a real-time WebSocket connection to allow direct communication between adopters and shelter staff.

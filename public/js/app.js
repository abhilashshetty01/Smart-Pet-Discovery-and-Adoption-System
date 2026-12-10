// ==================================================
// PET ADOPTION MANAGEMENT SYSTEM CLIENT SIDE LOGIC
// ==================================================

const API_BASE = '/api';

// Utility: Show Custom Toast Notification
function showToast(title, message, type = 'success') {
  const toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    // Create container if it doesn't exist
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container-custom position-fixed bottom-0 end-0 p-3';
    document.body.appendChild(container);
  }

  const toastId = 'toast_' + Date.now();
  const borderClass = type === 'success' ? 'border-success' : type === 'danger' ? 'border-danger' : 'border-warning';
  const icon = type === 'success' ? '✅' : type === 'danger' ? '❌' : '⚠️';

  const toastHtml = `
    <div id="${toastId}" class="toast glass-toast hide border ${borderClass}" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="toast-header glass-toast-header">
        <span class="me-2">${icon}</span>
        <strong class="me-auto">${title}</strong>
        <small class="text-muted">Just now</small>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
      <div class="toast-body text-white">
        ${message}
      </div>
    </div>
  `;

  document.getElementById('toastContainer').insertAdjacentHTML('beforeend', toastHtml);
  const toastElement = document.getElementById(toastId);
  const bsToast = new bootstrap.Toast(toastElement, { delay: 4000 });
  bsToast.show();

  // Remove element from DOM after it finishes hiding
  toastElement.addEventListener('hidden.bs.toast', () => {
    toastElement.remove();
  });
}

// 1. HOME PAGE LOGIC
async function initHomePage() {
  await loadStats();
  await loadFeaturedPets();
}

async function loadStats() {
  try {
    const res = await fetch(`${API_BASE}/pets/stats`);
    if (!res.ok) throw new Error('Failed to fetch statistics');
    const stats = await res.json();

    // Map stats to UI elements if they exist
    const totalEl = document.getElementById('statTotalPets');
    const availEl = document.getElementById('statAvailablePets');
    const adoptedEl = document.getElementById('statAdoptedPets');
    const adoptersEl = document.getElementById('statTotalAdopters');

    if (totalEl) totalEl.innerText = stats.totalPets;
    if (availEl) availEl.innerText = stats.availablePets;
    if (adoptedEl) adoptedEl.innerText = stats.adoptedPets;
    if (adoptersEl) adoptersEl.innerText = stats.totalAdopters;
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

async function loadFeaturedPets() {
  const container = document.getElementById('featuredPetsContainer');
  if (!container) return;

  try {
    const res = await fetch(`${API_BASE}/pets?status=Available`);
    if (!res.ok) throw new Error('Failed to fetch featured pets');
    const pets = await res.json();
    
    container.innerHTML = '';
    
    if (pets.length === 0) {
      container.innerHTML = `<div class="col-12 text-center text-muted"><p>No featured pets available right now. Check back later!</p></div>`;
      return;
    }

    // Show top 3 available pets on homepage
    const featured = pets.slice(0, 3);
    featured.forEach(pet => {
      container.appendChild(createPetCard(pet));
    });
  } catch (error) {
    console.error('Error loading featured pets:', error);
    container.innerHTML = `<div class="col-12 text-center text-danger"><p>Failed to load pets.</p></div>`;
  }
}

// 2. PETS PAGE LOGIC
let allPetsList = [];
async function initPetsPage() {
  // Set up search and filter event listeners
  const searchInput = document.getElementById('searchPets');
  const speciesSelect = document.getElementById('filterSpecies');
  const ageSelect = document.getElementById('filterAge');
  
  if (searchInput) searchInput.addEventListener('input', debounce(filterPetsHandler, 300));
  if (speciesSelect) speciesSelect.addEventListener('change', filterPetsHandler);
  if (ageSelect) ageSelect.addEventListener('change', filterPetsHandler);

  await loadPets();
}

async function loadPets() {
  const container = document.getElementById('petsContainer');
  if (!container) return;

  container.innerHTML = `
    <div class="col-12 text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>
  `;

  try {
    // Get filter values from UI
    const searchVal = document.getElementById('searchPets')?.value || '';
    const speciesVal = document.getElementById('filterSpecies')?.value || 'All';
    const ageVal = document.getElementById('filterAge')?.value || 'All';
    const statusVal = document.getElementById('filterStatus')?.value || 'Available'; // default to available on public page

    const queryParams = new URLSearchParams({
      search: searchVal,
      species: speciesVal,
      age: ageVal,
      status: statusVal
    });

    const res = await fetch(`${API_BASE}/pets?${queryParams.toString()}`);
    if (!res.ok) throw new Error('Failed to load pets');
    allPetsList = await res.json();

    renderPetsList(allPetsList);
  } catch (error) {
    console.error(error);
    container.innerHTML = `<div class="col-12 text-center text-danger my-5"><h4>Error loading pets. Please try again later.</h4></div>`;
  }
}

function filterPetsHandler() {
  loadPets();
}

function renderPetsList(pets) {
  const container = document.getElementById('petsContainer');
  if (!container) return;
  container.innerHTML = '';

  if (pets.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center my-5 py-5 glass-card">
        <h4 class="text-muted">No pets match your criteria</h4>
        <p class="text-secondary">Try adjusting your filters or search term!</p>
      </div>
    `;
    return;
  }

  pets.forEach(pet => {
    container.appendChild(createPetCard(pet));
  });
}

function createPetCard(pet, isAdmin = false) {
  const col = document.createElement('div');
  col.className = 'col-md-6 col-lg-4 mb-4 animated-fade-in';
  
  const statusBadgeClass = pet.Status === 'Available' ? 'badge-available' : 'badge-adopted';
  const ageLabel = pet.Age <= 1 ? `${pet.Age} yr (Young)` : pet.Age > 5 ? `${pet.Age} yrs (Senior)` : `${pet.Age} yrs (Adult)`;
  
  const actionButton = pet.Status === 'Available' 
    ? `<a href="adopt.html?petId=${pet.PetID}" class="btn btn-primary-custom w-100">Adopt Me!</a>`
    : `<button class="btn btn-secondary-custom w-100" disabled>Adopted</button>`;

  const cardContent = `
    <div class="card glass-card">
      <div class="card-img-container">
        <span class="card-badge ${statusBadgeClass}">${pet.Status}</span>
        <img src="${pet.ImageURL || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=600'}" alt="${pet.PetName}">
      </div>
      <div class="card-body p-4 d-flex flex-column justify-content-between">
        <div>
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h4 class="card-title mb-0 fw-bold">${pet.PetName}</h4>
            <span class="badge bg-secondary">${pet.Species}</span>
          </div>
          <p class="text-secondary mb-1"><strong>Breed:</strong> ${pet.Breed}</p>
          <p class="text-secondary mb-1"><strong>Age:</strong> ${ageLabel} | <strong>Gender:</strong> ${pet.Gender}</p>
          <p class="text-secondary mb-2"><strong>Vaccination:</strong> ${pet.VaccinationStatus}</p>
          <p class="text-secondary mb-3 text-truncate-3">${pet.Description || 'No description available.'}</p>
          ${pet.ShelterName ? `<p class="small text-info mb-3"><i class="bi bi-geo-alt"></i> Location: ${pet.ShelterName} (${pet.ShelterLocation})</p>` : ''}
        </div>
        <div class="mt-2">
          ${isAdmin ? `
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-info w-50" onclick="editPet(${pet.PetID})">Edit</button>
              <button class="btn btn-sm btn-danger w-50" onclick="deletePet(${pet.PetID})">Delete</button>
            </div>
          ` : actionButton}
        </div>
      </div>
    </div>
  `;

  col.innerHTML = cardContent;
  return col;
}

// 3. REGISTER ADOPTER PAGE LOGIC
function initRegisterPage() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add('was-validated');
      return;
    }

    const userData = {
      Name: document.getElementById('adopterName').value,
      Email: document.getElementById('adopterEmail').value,
      Phone: document.getElementById('adopterPhone').value,
      Address: document.getElementById('adopterAddress').value
    };

    try {
      const res = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 400 && data.user) {
          showToast('Already Registered', 'You are already registered! Directing you to adoption form...', 'warning');
          setTimeout(() => {
            window.location.href = `adopt.html?userId=${data.user.UserID}`;
          }, 2000);
          return;
        }
        throw new Error(data.message || 'Registration failed');
      }

      showToast('Success!', 'Registration successful! Directing to adoption page...', 'success');
      form.reset();
      form.classList.remove('was-validated');

      setTimeout(() => {
        window.location.href = `adopt.html?userId=${data.userId}`;
      }, 2000);

    } catch (error) {
      showToast('Registration Error', error.message, 'danger');
    }
  });
}

// 4. ADOPT PET PAGE LOGIC
async function initAdoptPage() {
  const petSelect = document.getElementById('adoptPetSelect');
  const userSelect = document.getElementById('adoptUserSelect');
  const form = document.getElementById('adoptForm');

  if (!form) return;

  // Load available pets and registered adopters to populate selects
  await loadAdoptDropdowns();

  // Pre-fill fields from Query Params if present
  const urlParams = new URLSearchParams(window.location.search);
  const queryPetId = urlParams.get('petId');
  const queryUserId = urlParams.get('userId');

  if (queryPetId && petSelect) {
    petSelect.value = queryPetId;
  }
  if (queryUserId && userSelect) {
    userSelect.value = queryUserId;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add('was-validated');
      return;
    }

    const adoptionData = {
      UserID: userSelect.value,
      PetID: petSelect.value,
      AdoptionDate: document.getElementById('adoptDate').value || new Date()
    };

    try {
      const res = await fetch(`${API_BASE}/adoptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adoptionData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Adoption failed');

      showToast('Congratulations!', 'Adoption registered successfully! Take care of your new pet.', 'success');
      form.reset();
      form.classList.remove('was-validated');

      setTimeout(() => {
        window.location.href = 'history.html';
      }, 2000);

    } catch (error) {
      showToast('Adoption Error', error.message, 'danger');
    }
  });
}

async function loadAdoptDropdowns() {
  const petSelect = document.getElementById('adoptPetSelect');
  const userSelect = document.getElementById('adoptUserSelect');

  try {
    // 1. Fetch available pets
    const petsRes = await fetch(`${API_BASE}/pets?status=Available`);
    const pets = await petsRes.json();
    if (petSelect) {
      petSelect.innerHTML = '<option value="" selected disabled>Choose a pet...</option>';
      pets.forEach(pet => {
        petSelect.insertAdjacentHTML('beforeend', `<option value="${pet.PetID}">${pet.PetName} (${pet.Species} - ${pet.Breed})</option>`);
      });
    }

    // 2. Fetch users
    const usersRes = await fetch(`${API_BASE}/users`);
    const users = await usersRes.json();
    if (userSelect) {
      userSelect.innerHTML = '<option value="" selected disabled>Choose your name...</option>';
      users.forEach(user => {
        userSelect.insertAdjacentHTML('beforeend', `<option value="${user.UserID}">${user.Name} (${user.Email})</option>`);
      });
    }
  } catch (error) {
    console.error('Error loading adoption form dropdowns:', error);
  }
}

// 5. ADOPTION HISTORY PAGE LOGIC
async function initHistoryPage() {
  const tableBody = document.getElementById('historyTableBody');
  if (!tableBody) return;

  tableBody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center py-4">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </td>
    </tr>
  `;

  try {
    const res = await fetch(`${API_BASE}/adoptions`);
    if (!res.ok) throw new Error('Failed to load history');
    const adoptions = await res.json();

    tableBody.innerHTML = '';
    if (adoptions.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted py-5">
            <h5>No adoptions recorded yet</h5>
            <p>Be the first to adopt a pet!</p>
          </td>
        </tr>
      `;
      return;
    }

    adoptions.forEach(record => {
      const dateStr = new Date(record.AdoptionDate).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
      });
      const tr = `
        <tr>
          <td><strong>#${record.AdoptionID}</strong></td>
          <td>
            <div class="d-flex align-items-center gap-3">
              <img src="${record.ImageURL}" alt="${record.PetName}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover;">
              <div>
                <span class="fw-bold d-block">${record.PetName}</span>
                <span class="small text-secondary">${record.Species} | ${record.Breed}</span>
              </div>
            </div>
          </td>
          <td>
            <span class="fw-bold d-block">${record.AdopterName}</span>
            <span class="small text-secondary">${record.AdopterEmail}</span>
          </td>
          <td>${record.AdopterPhone}</td>
          <td>${dateStr}</td>
          <td><span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2">Approved</span></td>
        </tr>
      `;
      tableBody.insertAdjacentHTML('beforeend', tr);
    });

  } catch (error) {
    console.error(error);
    tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">Failed to load adoption history</td></tr>`;
  }
}

// 6. ADMIN DASHBOARD LOGIC
async function initAdminPage() {
  await loadStats();
  await loadSheltersDropdown();
  await loadAdminPetsTable();
  setupAddPetForm();
}

async function loadSheltersDropdown() {
  const shelterSelect = document.getElementById('petShelter');
  if (!shelterSelect) return;

  try {
    const res = await fetch(`${API_BASE}/pets/shelters`);
    const shelters = await res.json();
    shelterSelect.innerHTML = '<option value="" selected disabled>Select Shelter Location</option>';
    shelters.forEach(s => {
      shelterSelect.insertAdjacentHTML('beforeend', `<option value="${s.ShelterID}">${s.ShelterName} (${s.Location})</option>`);
    });
  } catch (err) {
    console.error(err);
  }
}

async function loadAdminPetsTable() {
  const tableBody = document.getElementById('adminPetsTableBody');
  if (!tableBody) return;

  tableBody.innerHTML = `<tr><td colspan="8" class="text-center py-4"><div class="spinner-border text-primary" role="status"></div></td></tr>`;

  try {
    const res = await fetch(`${API_BASE}/pets`);
    const pets = await res.json();
    tableBody.innerHTML = '';

    if (pets.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-muted">No pets available. Add some first.</td></tr>`;
      return;
    }

    pets.forEach(pet => {
      const statusBadge = pet.Status === 'Available' 
        ? '<span class="badge bg-success-subtle text-success px-2 py-1">Available</span>'
        : '<span class="badge bg-danger-subtle text-danger px-2 py-1">Adopted</span>';

      const tr = `
        <tr>
          <td><strong>#${pet.PetID}</strong></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <img src="${pet.ImageURL}" alt="${pet.PetName}" style="width: 40px; height: 40px; border-radius: 8px; object-fit: cover;">
              <span class="fw-bold">${pet.PetName}</span>
            </div>
          </td>
          <td>${pet.Species}</td>
          <td>${pet.Breed}</td>
          <td>${pet.Age}</td>
          <td>${pet.Gender}</td>
          <td>${statusBadge}</td>
          <td>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-info" onclick="prepareEditPet(${pet.PetID})"><i class="bi bi-pencil"></i> Edit</button>
              <button class="btn btn-sm btn-outline-danger" onclick="deletePetHandler(${pet.PetID})"><i class="bi bi-trash"></i> Del</button>
            </div>
          </td>
        </tr>
      `;
      tableBody.insertAdjacentHTML('beforeend', tr);
    });

  } catch (error) {
    console.error(error);
    tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-danger">Failed to load pets list</td></tr>`;
  }
}

function setupAddPetForm() {
  const form = document.getElementById('addPetForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add('was-validated');
      return;
    }

    const isEdit = document.getElementById('isEdit').value === 'true';
    const petId = document.getElementById('editPetId').value;

    const petData = {
      PetName: document.getElementById('petName').value,
      Species: document.getElementById('petSpecies').value,
      Breed: document.getElementById('petBreed').value,
      Age: parseInt(document.getElementById('petAge').value),
      Gender: document.getElementById('petGender').value,
      VaccinationStatus: document.getElementById('petVaccination').value,
      Description: document.getElementById('petDesc').value,
      ImageURL: document.getElementById('petImg').value || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=600',
      Status: document.getElementById('petStatus').value,
      ShelterID: document.getElementById('petShelter').value
    };

    const url = isEdit ? `${API_BASE}/pets/${petId}` : `${API_BASE}/pets`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(petData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Operation failed');

      showToast(isEdit ? 'Pet Updated' : 'Pet Added', isEdit ? 'Pet details updated successfully!' : 'New pet added successfully!', 'success');
      
      // Reset form and UI
      form.reset();
      form.classList.remove('was-validated');
      resetAdminFormState();

      // Refresh items
      await loadAdminPetsTable();
      await loadStats();

      // Scroll to pets table
      document.getElementById('petsTableCard').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
      showToast('Error', error.message, 'danger');
    }
  });
}

// Prepare the Admin form for Editing a Pet
async function prepareEditPet(id) {
  try {
    const res = await fetch(`${API_BASE}/pets/${id}`);
    if (!res.ok) throw new Error('Pet not found');
    const pet = await res.json();

    // Fill form elements
    document.getElementById('petName').value = pet.PetName;
    document.getElementById('petSpecies').value = pet.Species;
    document.getElementById('petBreed').value = pet.Breed;
    document.getElementById('petAge').value = pet.Age;
    document.getElementById('petGender').value = pet.Gender;
    document.getElementById('petVaccination').value = pet.VaccinationStatus;
    document.getElementById('petDesc').value = pet.Description;
    document.getElementById('petImg').value = pet.ImageURL;
    document.getElementById('petStatus').value = pet.Status;
    if (pet.ShelterID) {
      document.getElementById('petShelter').value = pet.ShelterID;
    }

    // Set Edit State Flags
    document.getElementById('isEdit').value = 'true';
    document.getElementById('editPetId').value = id;
    
    // UI adjustments
    document.getElementById('formTitle').innerText = 'Edit Pet Details';
    document.getElementById('formSubmitBtn').innerText = 'Update Pet';
    document.getElementById('cancelEditBtn').classList.remove('d-none');

    // Scroll to form
    document.getElementById('formCard').scrollIntoView({ behavior: 'smooth' });

  } catch (error) {
    showToast('Error', error.message, 'danger');
  }
}

function resetAdminFormState() {
  document.getElementById('isEdit').value = 'false';
  document.getElementById('editPetId').value = '';
  document.getElementById('formTitle').innerText = 'Add New Pet';
  document.getElementById('formSubmitBtn').innerText = 'Add Pet to Listing';
  document.getElementById('cancelEditBtn').classList.add('d-none');
}

async function deletePetHandler(id) {
  if (!confirm('Are you sure you want to delete this pet listing? This action cannot be undone.')) return;

  try {
    const res = await fetch(`${API_BASE}/pets/${id}`, {
      method: 'DELETE'
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Deletion failed');

    showToast('Pet Deleted', 'Pet listed has been successfully removed.', 'success');
    await loadAdminPetsTable();
    await loadStats();
  } catch (error) {
    showToast('Delete Error', error.message, 'danger');
  }
}

// Helper: Debounce function for smooth real-time searching
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// 7. ADOPTERS LIST PAGE LOGIC
let allAdoptersList = [];

async function initAdoptersPage() {
  const searchInput = document.getElementById('searchAdopters');
  const resetBtn = document.getElementById('resetAdopterSearch');
  
  if (searchInput) {
    searchInput.addEventListener('input', debounce(filterAdoptersHandler, 300));
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      renderAdoptersList(allAdoptersList);
    });
  }

  await loadAdopters();
}

async function loadAdopters() {
  const tableBody = document.getElementById('adoptersTableBody');
  if (!tableBody) return;

  tableBody.innerHTML = `
    <tr>
      <td colspan="7" class="text-center py-4">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </td>
    </tr>
  `;

  try {
    const res = await fetch(`${API_BASE}/users`);
    if (!res.ok) throw new Error('Failed to load adopters list');
    allAdoptersList = await res.json();
    renderAdoptersList(allAdoptersList);
  } catch (error) {
    console.error(error);
    tableBody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-4">Failed to load adopters database list.</td></tr>`;
  }
}

function filterAdoptersHandler() {
  const searchVal = document.getElementById('searchAdopters')?.value.toLowerCase() || '';
  if (!searchVal) {
    renderAdoptersList(allAdoptersList);
    return;
  }

  const filtered = allAdoptersList.filter(adopter => {
    return (
      (adopter.Name && adopter.Name.toLowerCase().includes(searchVal)) ||
      (adopter.Email && adopter.Email.toLowerCase().includes(searchVal)) ||
      (adopter.Phone && adopter.Phone.toLowerCase().includes(searchVal)) ||
      (adopter.Address && adopter.Address.toLowerCase().includes(searchVal))
    );
  });

  renderAdoptersList(filtered);
}

function renderAdoptersList(adopters) {
  const tableBody = document.getElementById('adoptersTableBody');
  if (!tableBody) return;

  tableBody.innerHTML = '';

  if (adopters.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted py-4">
          No adopters match your search criteria.
        </td>
      </tr>
    `;
    return;
  }

  adopters.forEach(adopter => {
    const adoptedPetsText = adopter.AdoptedPets
      ? adopter.AdoptedPets.split(', ').map(petName => `<span class="badge bg-secondary me-1 mb-1">${petName}</span>`).join('')
      : '<span class="text-secondary small">None yet</span>';

    const adoptionCountBadge = adopter.AdoptionCount > 0
      ? `<span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill">${adopter.AdoptionCount}</span>`
      : `<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-3 py-2 rounded-pill">0</span>`;

    const tr = `
      <tr>
        <td><strong>#${adopter.UserID}</strong></td>
        <td><span class="fw-bold">${adopter.Name}</span></td>
        <td>${adopter.Email}</td>
        <td>${adopter.Phone}</td>
        <td>${adopter.Address}</td>
        <td class="text-center">${adoptionCountBadge}</td>
        <td>${adoptedPetsText}</td>
      </tr>
    `;
    tableBody.insertAdjacentHTML('beforeend', tr);
  });
}

// Page InitializationRouter
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;
  
  if (path.endsWith('index.html') || path === '/') {
    initHomePage();
  } else if (path.endsWith('pets.html')) {
    initPetsPage();
  } else if (path.endsWith('register.html')) {
    initRegisterPage();
  } else if (path.endsWith('adopt.html')) {
    initAdoptPage();
  } else if (path.endsWith('history.html')) {
    initHistoryPage();
  } else if (path.endsWith('admin.html')) {
    initAdminPage();
  } else if (path.endsWith('adopters.html')) {
    initAdoptersPage();
  }
});

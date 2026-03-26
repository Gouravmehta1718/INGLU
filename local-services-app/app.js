/* ==================== APP STATE ==================== */
let currentUser = null;       // Currently logged-in user
let selectedRating = 0;       // For review form star input
const ITEMS_PER_PAGE = 6;     // Pagination
let currentPages = { hospitals:1, beauticians:1, schools:1 };

/* ==================== INITIALIZATION ==================== */
document.addEventListener('DOMContentLoaded', () => {
  // Try to restore session from localStorage
  const saved = localStorage.getItem('localconnect_user');
  if (saved) {
    currentUser = JSON.parse(saved);
    updateAuthUI();
  }
  updateHomeStats();
  renderTopRated();
});

/* ==================== PAGE NAVIGATION ==================== */
function showPage(page) {
  // Hide all pages, show selected
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('page-' + page);
  if (el) el.classList.add('active');

  // Update active nav link
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.querySelectorAll(`.nav-link[data-page="${page}"]`).forEach(l => l.classList.add('active'));

  // Close mobile menu
  document.getElementById('navLinks').classList.remove('show');
  window.scrollTo(0, 0);

  // Render page content
  if (['hospitals','beauticians','schools'].includes(page)) {
    const cat = page === 'hospitals' ? 'hospital' : page === 'beauticians' ? 'beautician' : 'school';
    renderFilters(cat, page);
    renderListings(cat, page);
  } else if (page === 'bookmarks') {
    renderBookmarks();
  } else if (page === 'dashboard') {
    if (!currentUser) { openModal('loginModal'); showPage('home'); return; }
    renderDashboard();
  } else if (page === 'home') {
    updateHomeStats();
    renderTopRated();
  }
}

/* ==================== AUTHENTICATION ==================== */
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const user = USERS_DB.find(u => u.email === email && u.password === password);
  if (!user) { showToast('Invalid email or password!'); return; }
  loginAs(user);
}

function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const role = document.getElementById('signupRole').value;
  if (USERS_DB.find(u => u.email === email)) { showToast('Email already registered!'); return; }
  const newUser = { id: 'u' + Date.now(), name, email, password, role };
  USERS_DB.push(newUser);
  loginAs(newUser);
  closeModal('signupModal');
  showToast('Account created successfully!');
}

function demoLogin(role) {
  const map = { user:'user@test.com', owner:'owner@test.com', admin:'admin@test.com' };
  const user = USERS_DB.find(u => u.email === map[role]);
  if (user) loginAs(user);
}

function loginAs(user) {
  currentUser = { id:user.id, name:user.name, email:user.email, role:user.role };
  localStorage.setItem('localconnect_user', JSON.stringify(currentUser));
  updateAuthUI();
  closeModal('loginModal');
  closeModal('signupModal');
  showToast(`Welcome, ${user.name}!`);
}

function logout() {
  currentUser = null;
  localStorage.removeItem('localconnect_user');
  updateAuthUI();
  showPage('home');
  showToast('Logged out successfully');
  document.getElementById('userDropdown').classList.add('hidden');
}

function updateAuthUI() {
  const authBtns = document.getElementById('authButtons');
  const userMenu = document.getElementById('userMenu');
  if (currentUser) {
    authBtns.classList.add('hidden');
    userMenu.classList.remove('hidden');
    const initial = currentUser.name.charAt(0).toUpperCase();
    document.getElementById('userInitial').textContent = initial;
    document.getElementById('dropdownName').textContent = currentUser.name;
    const roleBadge = document.getElementById('dropdownRole');
    roleBadge.textContent = currentUser.role;
    roleBadge.className = 'role-badge ' + currentUser.role;
    // Show admin tabs
    document.querySelectorAll('.admin-only').forEach(el => {
      el.classList.toggle('hidden', currentUser.role !== 'admin');
    });
  } else {
    authBtns.classList.remove('hidden');
    userMenu.classList.add('hidden');
  }
}

function toggleDropdown() {
  document.getElementById('userDropdown').classList.toggle('hidden');
}

// Close dropdown on outside click
document.addEventListener('click', (e) => {
  if (!e.target.closest('.user-menu')) {
    const dd = document.getElementById('userDropdown');
    if (dd) dd.classList.add('hidden');
  }
});

function toggleMobileMenu() {
  document.getElementById('navLinks').classList.toggle('show');
}

/* ==================== HOME PAGE ==================== */
function updateHomeStats() {
  const approved = LISTINGS_DB.filter(l => l.status === 'approved');
  document.getElementById('statListings').textContent = approved.length;
  document.getElementById('statReviews').textContent = REVIEWS_DB.length;
  document.getElementById('statUsers').textContent = USERS_DB.length;
  document.getElementById('countHospitals').textContent = approved.filter(l=>l.category==='hospital').length + ' listings';
  document.getElementById('countBeauticians').textContent = approved.filter(l=>l.category==='beautician').length + ' listings';
  document.getElementById('countSchools').textContent = approved.filter(l=>l.category==='school').length + ' listings';
}

function renderTopRated() {
  const top = LISTINGS_DB.filter(l=>l.status==='approved').sort((a,b)=>calcAvgRating(b.id)-calcAvgRating(a.id)).slice(0,3);
  document.getElementById('topRatedGrid').innerHTML = top.map(l => createListingCard(l)).join('');
}

function handleHeroSearch(e) { if(e.key==='Enter') performHeroSearch(); }
function performHeroSearch() {
  const q = document.getElementById('heroSearch').value.trim().toLowerCase();
  if (!q) return;
  // Find which category has results and go there
  const match = LISTINGS_DB.find(l => l.status==='approved' && (l.name.toLowerCase().includes(q) || l.area.toLowerCase().includes(q)));
  if (match) {
    const pageMap = {hospital:'hospitals',beautician:'beauticians',school:'schools'};
    showPage(pageMap[match.category]);
    // Set search in filters
    const searchInput = document.querySelector(`#filters-${pageMap[match.category]} input[type="text"]`);
    if (searchInput) { searchInput.value = q; renderListings(match.category, pageMap[match.category]); }
  } else {
    showToast('No results found');
  }
}

/* ==================== FILTERS ==================== */
function renderFilters(category, page) {
  const areas = [...new Set(LISTINGS_DB.filter(l=>l.category===category).map(l=>l.area))];
  const types = [...new Set(LISTINGS_DB.filter(l=>l.category===category).map(l=>l.type))];
  const container = document.getElementById('filters-' + page);
  container.innerHTML = `
    <input type="text" placeholder="Search by name..." oninput="renderListings('${category}','${page}')">
    <select onchange="renderListings('${category}','${page}')">
      <option value="">All Areas</option>
      ${areas.map(a=>`<option value="${a}">${a}</option>`).join('')}
    </select>
    <select onchange="renderListings('${category}','${page}')">
      <option value="">All Types</option>
      ${types.map(t=>`<option value="${t}">${t}</option>`).join('')}
    </select>
    <select onchange="renderListings('${category}','${page}')">
      <option value="">All Ratings</option>
      <option value="4">4★ & above</option>
      <option value="3">3★ & above</option>
    </select>
    <button class="filter-tag" data-filter="24x7" onclick="this.classList.toggle('active');renderListings('${category}','${page}')">
      <i class="fas fa-clock"></i> Open 24x7
    </button>
  `;
}

function getFilters(page) {
  const container = document.getElementById('filters-' + page);
  if (!container) return {};
  const inputs = container.querySelectorAll('input, select');
  const is24 = container.querySelector('.filter-tag')?.classList.contains('active');
  return {
    search: inputs[0]?.value?.toLowerCase() || '',
    area: inputs[1]?.value || '',
    type: inputs[2]?.value || '',
    minRating: parseFloat(inputs[3]?.value) || 0,
    is24x7: is24 || false,
  };
}

/* ==================== LISTINGS RENDERING ==================== */
function renderListings(category, page) {
  const filters = getFilters(page);
  let items = LISTINGS_DB.filter(l => l.category === category && l.status === 'approved');
  // Apply filters
  if (filters.search) items = items.filter(l => l.name.toLowerCase().includes(filters.search));
  if (filters.area) items = items.filter(l => l.area === filters.area);
  if (filters.type) items = items.filter(l => l.type === filters.type);
  if (filters.minRating) items = items.filter(l => calcAvgRating(l.id) >= filters.minRating);
  if (filters.is24x7) items = items.filter(l => l.hours === '24x7');

  // Pagination
  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE) || 1;
  if (currentPages[page] > totalPages) currentPages[page] = 1;
  const start = (currentPages[page] - 1) * ITEMS_PER_PAGE;
  const pageItems = items.slice(start, start + ITEMS_PER_PAGE);

  const grid = document.getElementById('grid-' + page);
  grid.innerHTML = pageItems.length
    ? pageItems.map(l => createListingCard(l)).join('') + renderPagination(page, totalPages)
    : '<div class="empty-state"><i class="fas fa-search"></i><h3>No listings found</h3><p>Try adjusting your filters</p></div>';
}

function renderPagination(page, total) {
  if (total <= 1) return '';
  let html = '<div class="pagination" style="grid-column:1/-1">';
  for (let i = 1; i <= total; i++) {
    html += `<button class="${i===currentPages[page]?'active':''}" onclick="currentPages['${page}']=${i};renderListings('${page==='hospitals'?'hospital':page==='beauticians'?'beautician':'school'}','${page}')">${i}</button>`;
  }
  return html + '</div>';
}

/* ==================== LISTING CARD ==================== */
function createListingCard(listing) {
  const avg = calcAvgRating(listing.id);
  const reviewCount = REVIEWS_DB.filter(r => r.listingId === listing.id).length;
  const isBookmarked = currentUser && BOOKMARKS[currentUser.id]?.includes(listing.id);
  const iconMap = { hospital:'fa-hospital', beautician:'fa-spa', school:'fa-graduation-cap' };

  return `
    <div class="listing-card" onclick="openDetail('${listing.id}')">
      <div class="listing-img">
        ${listing.image ? `<img src="${listing.image}" alt="${listing.name}">` : `<i class="fas ${iconMap[listing.category]}"></i>`}
        ${listing.hours==='24x7' ? '<span class="badge-24">24x7</span>' : ''}
        <button class="bookmark-btn ${isBookmarked?'active':''}" onclick="event.stopPropagation();toggleBookmark('${listing.id}')">
          <i class="fas fa-bookmark"></i>
        </button>
      </div>
      <div class="listing-body">
        <h3>${listing.name}</h3>
        <div class="listing-meta">
          <span><i class="fas fa-map-marker-alt"></i> ${listing.address}</span>
          <span><i class="fas fa-phone"></i> ${listing.phone}</span>
        </div>
        <div class="listing-rating">
          <div class="stars">${renderStars(avg)}</div>
          <span class="rating-num">${avg.toFixed(1)}</span>
          <span class="review-count">(${reviewCount} reviews)</span>
        </div>
      </div>
      <div class="listing-footer">
        <span class="area-tag"><i class="fas fa-map-pin"></i> ${listing.area}</span>
        <span class="area-tag">${listing.type}</span>
      </div>
    </div>
  `;
}

/* ==================== RATINGS & STARS ==================== */
function calcAvgRating(listingId) {
  const reviews = REVIEWS_DB.filter(r => r.listingId === listingId);
  if (!reviews.length) return LISTINGS_DB.find(l=>l.id===listingId)?.rating || 0;
  return reviews.reduce((s,r) => s + r.rating, 0) / reviews.length;
}

function renderStars(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += i <= Math.round(rating) ? '<i class="fas fa-star"></i>' : '<i class="fas fa-star empty"></i>';
  }
  return html;
}

/* ==================== DETAIL VIEW ==================== */
function openDetail(id) {
  const listing = LISTINGS_DB.find(l => l.id === id);
  if (!listing) return;
  const avg = calcAvgRating(id);
  const reviews = REVIEWS_DB.filter(r => r.listingId === id);
  const isBookmarked = currentUser && BOOKMARKS[currentUser.id]?.includes(id);

  document.getElementById('detailContent').innerHTML = `
    <div class="detail-header">
      <h2>${listing.name}</h2>
      <div class="listing-rating" style="margin-top:8px">
        <div class="stars">${renderStars(avg)}</div>
        <span class="rating-num">${avg.toFixed(1)}</span>
        <span class="review-count">(${reviews.length} reviews)</span>
      </div>
    </div>
    <div class="detail-info">
      <span><i class="fas fa-tag"></i> ${listing.type} · ${listing.category.charAt(0).toUpperCase()+listing.category.slice(1)}</span>
      <span><i class="fas fa-map-marker-alt"></i> ${listing.address}</span>
      <span><i class="fas fa-map-pin"></i> ${listing.area}</span>
      <span><i class="fas fa-phone"></i> ${listing.phone}</span>
      <span><i class="fas fa-clock"></i> ${listing.hours==='24x7'?'Open 24x7':'Regular Hours'}</span>
    </div>
    ${listing.desc ? `<p style="color:var(--text-light);font-size:0.9rem;margin:12px 0">${listing.desc}</p>` : ''}
    <div class="detail-actions">
      <button class="btn ${isBookmarked?'btn-primary':'btn-outline'}" onclick="toggleBookmark('${id}');openDetail('${id}')">
        <i class="fas fa-bookmark"></i> ${isBookmarked?'Saved':'Save'}
      </button>
      <button class="btn btn-primary" onclick="openReviewForm('${id}')">
        <i class="fas fa-star"></i> Write Review
      </button>
      <a href="tel:${listing.phone}" class="btn btn-success"><i class="fas fa-phone"></i> Call</a>
    </div>
    <div class="reviews-section">
      <h3><i class="fas fa-comments"></i> Reviews (${reviews.length})</h3>
      ${reviews.length ? reviews.map(r => {
        const user = USERS_DB.find(u=>u.id===r.userId);
        return `<div class="review-card">
          <div class="review-header">
            <div>
              <span class="reviewer">${user?user.name:'Anonymous'}</span>
              <div class="stars" style="font-size:0.75rem">${renderStars(r.rating)}</div>
            </div>
            <span class="review-date">${r.date}</span>
          </div>
          <p>${r.comment}</p>
        </div>`;
      }).join('') : '<p style="color:var(--text-light)">No reviews yet. Be the first to review!</p>'}
    </div>
  `;
  openModal('detailModal');
}

/* ==================== REVIEWS ==================== */
function openReviewForm(listingId) {
  if (!currentUser) { closeModal('detailModal'); openModal('loginModal'); showToast('Please log in to write a review'); return; }
  document.getElementById('reviewListingId').value = listingId;
  selectedRating = 0;
  document.querySelectorAll('#starInput i').forEach(s => s.classList.remove('active'));
  document.getElementById('reviewComment').value = '';
  closeModal('detailModal');
  openModal('reviewModal');
}

function setRating(val) {
  selectedRating = val;
  document.querySelectorAll('#starInput i').forEach(s => {
    s.classList.toggle('active', parseInt(s.dataset.val) <= val);
  });
}

function submitReview(e) {
  e.preventDefault();
  if (!selectedRating) { showToast('Please select a rating'); return; }
  const review = {
    id: 'r' + Date.now(),
    userId: currentUser.id,
    listingId: document.getElementById('reviewListingId').value,
    rating: selectedRating,
    comment: document.getElementById('reviewComment').value,
    date: new Date().toISOString().split('T')[0],
  };
  REVIEWS_DB.push(review);
  closeModal('reviewModal');
  showToast('Review submitted successfully!');
  openDetail(review.listingId);
}

/* ==================== BOOKMARKS ==================== */
function toggleBookmark(listingId) {
  if (!currentUser) { openModal('loginModal'); showToast('Please log in to bookmark'); return; }
  if (!BOOKMARKS[currentUser.id]) BOOKMARKS[currentUser.id] = [];
  const idx = BOOKMARKS[currentUser.id].indexOf(listingId);
  if (idx >= 0) {
    BOOKMARKS[currentUser.id].splice(idx, 1);
    showToast('Removed from bookmarks');
  } else {
    BOOKMARKS[currentUser.id].push(listingId);
    showToast('Added to bookmarks!');
  }
  // Re-render current page
  renderTopRated();
}

function renderBookmarks() {
  const grid = document.getElementById('grid-bookmarks');
  const empty = document.getElementById('emptyBookmarks');
  if (!currentUser || !BOOKMARKS[currentUser.id]?.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  const items = BOOKMARKS[currentUser.id].map(id => LISTINGS_DB.find(l=>l.id===id)).filter(Boolean);
  grid.innerHTML = items.map(l => createListingCard(l)).join('');
}

/* ==================== DASHBOARD ==================== */
function renderDashboard() {
  if (!currentUser) return;
  // Update sidebar
  document.getElementById('dashAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
  document.getElementById('dashName').textContent = currentUser.name;
  const rb = document.getElementById('dashRole');
  rb.textContent = currentUser.role;
  rb.className = 'role-badge ' + currentUser.role;

  // Show/hide admin tabs
  document.querySelectorAll('.admin-only').forEach(el => {
    el.classList.toggle('hidden', currentUser.role !== 'admin');
  });

  renderDashOverview();
  renderMyListings();
  renderMyReviews();
  if (currentUser.role === 'admin') {
    renderPendingListings();
    renderUsersTable();
  }
}

function showDashTab(tab) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.dash-link').forEach(l => l.classList.remove('active'));
  document.getElementById('tab-' + tab)?.classList.add('active');
  document.querySelector(`.dash-link[data-tab="${tab}"]`)?.classList.add('active');
}

function renderDashOverview() {
  const myListings = LISTINGS_DB.filter(l => l.createdBy === currentUser.id);
  const myReviews = REVIEWS_DB.filter(r => r.userId === currentUser.id);
  const myBookmarks = BOOKMARKS[currentUser.id]?.length || 0;

  let stats = [
    { icon:'fa-list', color:'#dbeafe', textColor:'#2563eb', label:'My Listings', value:myListings.length },
    { icon:'fa-star', color:'#fef3c7', textColor:'#f59e0b', label:'My Reviews', value:myReviews.length },
    { icon:'fa-bookmark', color:'#d1fae5', textColor:'#10b981', label:'Bookmarks', value:myBookmarks },
  ];

  if (currentUser.role === 'admin') {
    stats.push(
      { icon:'fa-clock', color:'#fee2e2', textColor:'#ef4444', label:'Pending', value:LISTINGS_DB.filter(l=>l.status==='pending').length },
      { icon:'fa-users', color:'#e0e7ff', textColor:'#6366f1', label:'Total Users', value:USERS_DB.length },
      { icon:'fa-building', color:'#fce7f3', textColor:'#ec4899', label:'Total Listings', value:LISTINGS_DB.length },
    );
  }

  document.getElementById('dashStats').innerHTML = stats.map(s => `
    <div class="dash-stat-card">
      <div class="stat-icon" style="background:${s.color};color:${s.textColor}"><i class="fas ${s.icon}"></i></div>
      <h4>${s.value}</h4>
      <p>${s.label}</p>
    </div>
  `).join('');
}

function renderMyListings() {
  const items = LISTINGS_DB.filter(l => l.createdBy === currentUser.id);
  const grid = document.getElementById('myListingsGrid');
  grid.innerHTML = items.length
    ? items.map(l => `
      <div class="listing-card">
        <div class="listing-body">
          <div style="display:flex;justify-content:space-between;align-items:start">
            <h3>${l.name}</h3>
            <span class="status-badge ${l.status}">${l.status}</span>
          </div>
          <div class="listing-meta">
            <span><i class="fas fa-tag"></i> ${l.category} · ${l.type}</span>
            <span><i class="fas fa-map-marker-alt"></i> ${l.address}</span>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px">
            <button class="btn btn-outline btn-sm" onclick="editListing('${l.id}')"><i class="fas fa-edit"></i> Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteListing('${l.id}')"><i class="fas fa-trash"></i> Delete</button>
          </div>
        </div>
      </div>
    `).join('')
    : '<div class="empty-state"><i class="fas fa-list"></i><h3>No listings yet</h3><p>Add your first business listing!</p></div>';
}

function renderMyReviews() {
  const reviews = REVIEWS_DB.filter(r => r.userId === currentUser.id);
  const container = document.getElementById('myReviewsList');
  container.innerHTML = reviews.length
    ? reviews.map(r => {
      const listing = LISTINGS_DB.find(l=>l.id===r.listingId);
      return `<div class="review-card">
        <div class="review-header">
          <div>
            <span class="reviewer">${listing?listing.name:'Unknown'}</span>
            <div class="stars" style="font-size:0.75rem">${renderStars(r.rating)}</div>
          </div>
          <span class="review-date">${r.date}</span>
        </div>
        <p>${r.comment}</p>
      </div>`;
    }).join('')
    : '<div class="empty-state"><i class="fas fa-star"></i><h3>No reviews yet</h3><p>Start reviewing services you\'ve used!</p></div>';
}

/* ==================== ADD / EDIT LISTING ==================== */
function submitListing(e) {
  e.preventDefault();
  if (!currentUser) { openModal('loginModal'); return; }
  const listing = {
    id: 'l' + Date.now(),
    name: document.getElementById('listingName').value,
    category: document.getElementById('listingCategory').value,
    phone: document.getElementById('listingPhone').value,
    area: document.getElementById('listingArea').value,
    address: document.getElementById('listingAddress').value,
    type: document.getElementById('listingType').value || 'General',
    hours: document.getElementById('listingHours').value,
    desc: document.getElementById('listingDesc').value,
    image: document.getElementById('listingImage').value,
    rating: 0,
    status: currentUser.role === 'admin' ? 'approved' : 'pending',
    createdBy: currentUser.id,
  };
  LISTINGS_DB.push(listing);
  document.getElementById('addListingForm').reset();
  showToast(listing.status === 'approved' ? 'Listing added!' : 'Listing submitted for approval!');
  renderDashboard();
  showDashTab('my-listings');
}

function editListing(id) {
  const l = LISTINGS_DB.find(li => li.id === id);
  if (!l) return;
  showDashTab('add-listing');
  document.getElementById('listingName').value = l.name;
  document.getElementById('listingCategory').value = l.category;
  document.getElementById('listingPhone').value = l.phone;
  document.getElementById('listingArea').value = l.area;
  document.getElementById('listingAddress').value = l.address;
  document.getElementById('listingType').value = l.type;
  document.getElementById('listingHours').value = l.hours;
  document.getElementById('listingDesc').value = l.desc || '';
  document.getElementById('listingImage').value = l.image || '';
  // Remove old, will create new on submit
  const idx = LISTINGS_DB.indexOf(l);
  if (idx >= 0) LISTINGS_DB.splice(idx, 1);
}

function deleteListing(id) {
  if (!confirm('Delete this listing?')) return;
  const idx = LISTINGS_DB.findIndex(l => l.id === id);
  if (idx >= 0) LISTINGS_DB.splice(idx, 1);
  showToast('Listing deleted');
  renderDashboard();
}

/* ==================== ADMIN: PENDING APPROVAL ==================== */
function renderPendingListings() {
  const pending = LISTINGS_DB.filter(l => l.status === 'pending');
  const grid = document.getElementById('pendingGrid');
  grid.innerHTML = pending.length
    ? pending.map(l => `
      <div class="listing-card">
        <div class="listing-body">
          <h3>${l.name}</h3>
          <div class="listing-meta">
            <span><i class="fas fa-tag"></i> ${l.category} · ${l.type}</span>
            <span><i class="fas fa-map-marker-alt"></i> ${l.address}, ${l.area}</span>
            <span><i class="fas fa-phone"></i> ${l.phone}</span>
            <span><i class="fas fa-user"></i> Added by: ${USERS_DB.find(u=>u.id===l.createdBy)?.name||'Unknown'}</span>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px">
            <button class="btn btn-success btn-sm" onclick="approveListing('${l.id}')"><i class="fas fa-check"></i> Approve</button>
            <button class="btn btn-danger btn-sm" onclick="rejectListing('${l.id}')"><i class="fas fa-times"></i> Reject</button>
          </div>
        </div>
      </div>
    `).join('')
    : '<div class="empty-state"><i class="fas fa-check-circle"></i><h3>All caught up!</h3><p>No pending listings to review</p></div>';
}

function approveListing(id) {
  const l = LISTINGS_DB.find(li => li.id === id);
  if (l) { l.status = 'approved'; showToast('Listing approved!'); renderDashboard(); }
}

function rejectListing(id) {
  const l = LISTINGS_DB.find(li => li.id === id);
  if (l) { l.status = 'rejected'; showToast('Listing rejected'); renderDashboard(); }
}

/* ==================== ADMIN: MANAGE USERS ==================== */
function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  tbody.innerHTML = USERS_DB.map(u => `
    <tr>
      <td><strong>${u.name}</strong></td>
      <td>${u.email}</td>
      <td><span class="role-badge ${u.role}">${u.role}</span></td>
      <td>
        <select onchange="changeUserRole('${u.id}',this.value)" style="padding:4px 8px;border:1px solid var(--border);border-radius:4px;font-size:0.8rem">
          <option value="user" ${u.role==='user'?'selected':''}>User</option>
          <option value="owner" ${u.role==='owner'?'selected':''}>Owner</option>
          <option value="admin" ${u.role==='admin'?'selected':''}>Admin</option>
        </select>
        ${u.id !== currentUser?.id ? `<button class="btn btn-danger btn-sm" style="margin-left:6px" onclick="deleteUser('${u.id}')"><i class="fas fa-trash"></i></button>` : ''}
      </td>
    </tr>
  `).join('');
}

function changeUserRole(userId, newRole) {
  const u = USERS_DB.find(user => user.id === userId);
  if (u) { u.role = newRole; showToast(`Role updated to ${newRole}`); renderUsersTable(); }
}

function deleteUser(userId) {
  if (!confirm('Delete this user?')) return;
  const idx = USERS_DB.findIndex(u => u.id === userId);
  if (idx >= 0) { USERS_DB.splice(idx, 1); showToast('User deleted'); renderUsersTable(); }
}

/* ==================== MODALS ==================== */
function openModal(id) { document.getElementById(id)?.classList.add('active'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('active'); }

// Close modal on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

/* ==================== TOAST ==================== */
function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

import{
  initializeData,
  getTrains,
  getUsers,
  getBookings,
  getCoupons,
  saveTrains,
  saveUsers,
  saveBookings,
  saveCoupons,
  getCurrentUser,
  setCurrentUser,
  generatePNR,
  generateBookingId,
  generateCouponId,
  stations,
  getWeeklyBookings,
  getMostBookedTrains,
  validateCoupon,
  applyCoupon,
} from './data.js';

// Initialize data on page load
initializeData();

// Configuration defaults
const MAX_SEATS_PER_BOOKING = 6;
const SEAT_LABEL_FORMAT = 'CLASS_INDEX';

// Global variables
let currentTrain = null;
let trackingInterval = null;
let appliedCouponData = null;
let currentBookingToCancel = null;
let pendingGuestBooking = null;
let currentDeleteAction = null;

// ----------Dark Mode Management----------
function initDarkMode(){
  const savedTheme = localStorage.getItem('railbook_theme');
  if(savedTheme === 'dark'){
    document.body.classList.add('dark-mode');
    updateThemeIcon(true);
  }
}

function toggleDarkMode(){
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('railbook_theme', isDark ? 'dark' : 'light');
  updateThemeIcon(isDark);
}

function updateThemeIcon(isDark){
  const themeIcons = document.querySelectorAll('.theme-icon');
  themeIcons.forEach(icon => {
    icon.textHTML = isDark ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
  });
}

// Add event listeners for theme toggle buttons
document.addEventListener('DOMContentLoaded', () => {
  // Initialize dark mode on page load
  initDarkMode();

  const themeToggles = document.querySelectorAll('#themeToggle');
  themeToggles.forEach(toggle => {
    toggle.addEventListener('click', toggleDarkMode);
  });

  const settingsToggle = document.querySelectorAll('#settingsToggle');
  settingsToggle.forEach(toggle => {
    toggle.addEventListener('click', openSettings);
  });
});

// ----------Utility Functions----------
function showNotification(message, type = 'success'){
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = `<i class="bi bi-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 3000);
}

function formatDate(dateString){
  const date = new Date(dateString);
  if(isNaN(date)) return dateString;
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Safe query helper 
function $id(id) {
  return document.getElementById(id);
}

// ----------Navigation---------- 
function updateNavigation(){
  const currentUser = getCurrentUser();
  const authLink = $id('authLink');

  if(authLink){
    if(currentUser){
      authLink.textContent = 'Logout';
      authLink.href = '#';
      authLink.onclick = (e) => {
        e.preventDefault();
        setCurrentUser(null);
        showNotification('Logged out successfully');
        setTimeout(() => window.location.href = 'index.html', 500);
      };
    } else{
      authLink.textContent = 'Login';
      authLink.href = 'auth.html';
      authLink.onclick = null;
    }
  }

  // Show admin nav link if admin 
  const adminNavItem = $id('adminNavItem');
  if(adminNavItem){
    if(currentUser && currentUser.role === 'admin') adminNavItem.style.display = 'block';
    else adminNavItem.style.display ='none';
  }
}

// ----------Hamburger menu---------- 
const hamburger = $id('hamburger');
const navMenu = $id('navMenu');

if(hamburger && navMenu){
  hamburger.addEventListener('click', () => navMenu.classList.toggle('active'));
}

// ----------Seat map initialization----------
function ensureSeatMaps(){
  const trains = getTrains();
  let changed = false;
  trains.forEach(train => {
    if(!train.classes) return;
    Object.entries(train.classes).forEach(([cls, info]) =>{
      // Determine seat count base 
      const seatCount = info.totalSeats || info.available || 0;
      if(!Array.isArray(info.seats) || info.seats.length !== seatCount){
        // Create seats array: 0 free, 1 booked 
        const seats = new Array(seatCount).fill(0);

        // If some bookings exist for this train & class, mark booked seats 
        // We'll scan existing bookings and mark any seats if booking has seatIndices
        const bookings = getBookings();
        bookings.forEach(b => {
          if(b.trainId === train.id && b.class === cls && Array.isArray(b.seatIndices)){
            b.seatIndices.forEach(idx => { if (idx >= 0 && idx < seats.length) seats[idx] = 1; });
          } else if(b.trainId === train.id && b.class === cls && Array.isArray(b.seats) && b.seats.length){
            // try to parse seat labels like "2A-14"
            b.seats.forEach(label => {
              try {
                const parts = String(label).split('-');
                const maybeNum = parseInt(parts[parts.length - 1], 10);
                if(!isNaN(maybeNum) && maybeNum > 0){
                  const idx = maybeNum - 1;
                  if(idx >= 0 && idx < seats.length) seats[idx] = 1;
                }
              } catch (error) {}
            });
          }
        });

        info.seats = seats;
        // Recalculate available to match seats free if available is missing or inconsistent 
        const freeCount = seats.reduce((s, v) => s+ (v === 0 ? 1 : 0), 0);
        info.available = freeCount;
        changed = true;
      }
    });
  });
  if(changed) saveTrains(trains);
}

// ----------Consecutive seat finder----------
function findConsecutiveSeats(seatsArray, k){
  if(!Array.isArray(seatsArray)) return null;
  const n = seatsArray.length;
  if(k <= 0 || k > n) return null;
  let run = 0;
  for(let i = 0; i < n; i++){
    if(seatsArray[i] === 0 ) run++;
    else run = 0;

    if(run === k){
      const start = i - k + 1;
      return Array.from({ length: k }, (_, idx) => start + idx);
    }
  }
  return null;
}

// ----------Fallback: find any available seats(non-consecutive) up to k----------
function findAnySeats(seatsArray, k){
  const indices = [];
  for(let i = 0; i < seatsArray.length && indices.length < k; i++){
    if(seatsArray[i] === 0) indices.push(i);
  }
  return indices.length === k ? indices: null;
}

// ----------Create seat label, format: CLASS-INDEX (1-based)-----------
function seatLabel(cls, idx){
  // idx is 0-based index 
  return `${cls}-${idx + 1}`;
}

// -----------Home Page quick search & popular routes---------- 
if(window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')){
  // Set default date
  const journeyDate = $id('journeyDate');
  if(journeyDate){
    const today = new Date().toISOString().split('T')[0];
    journeyDate.value = today;
    journeyDate.min = today;
  }

  // Quick search form 

  const quickSearchForm = $id('quickSearchForm');
  if(quickSearchForm){
    quickSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const from = $id('fromStation').value.trim();
      const to = $id('toStation').value.trim();
      const date = $id('journeyDate').value;
      localStorage.setItem('searchParams', JSON.stringify({ from, to, date }));
      window.location.href = 'search.html';
    });
  }

  // -----------Populated popular routes----------
  const popularRoutes = $id('popularRoutes');
  if(popularRoutes){
    const trains = getTrains();
    const seen = new Set();
    const routes = [];
    trains.slice(0, 12).forEach(train => {
      const key = `${train.from}_${train.to}`;
      if(!seen.has(key)){
        seen.add(key);
        routes.push({ from: train.from, to: train.to, trains: trains.filter(t => t.from === train.from && t.to === train.to).length });
      }
    });

    popularRoutes.innerHTML = routes.map(route => `
      <div class="route-card" onclick="searchRoute('${route.from}', '${route.to}')">
        <h3>${route.from} → ${route.to}</h3>
        <p><i class="bi bi-train-front"></i> ${route.trains} trains available</p>
      </div>
    `).join('');
  }
}

window.searchRoute = function(from, to){
  const today = new Date().toISOString().split('T')[0];
  localStorage.setItem('searchParams', JSON.stringify({ from, to, date: today }));
  window.location.href = 'search.html';
};

// ----------Auth Page---------- 
if(window.location.pathname.includes('auth.html')){
  const authTabs = document.querySelectorAll('.auth-tab');
  const loginForm = $id('loginForm');
  const registerForm = $id('registerForm');

  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      authTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const tabName = tab.dataset.tab;
      if(tabName === 'login'){
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
      } else{
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
      }
    });
  });

  if(loginForm){
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $id('loginEmail').value;
      const password = $id('loginPassword').value;
      const users = getUsers();
      const user = users.find(u => u.email === email && u.password === password);
      if(user){
        setCurrentUser(user);
        showNotification('Login successfully!');
        setTimeout(() => window.location.href = 'index.html', 1000);
      } else{
        showNotification('Invalid email or password', 'error');
      }
    });
  }

  if(registerForm){
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $id('regName').value.trim();
      const email = $id('regEmail').value.trim();
      const mobile = $id('regMobile').value.trim();
      const password = $id('regPassword').value;
      const confirmPassword = $id('regConfirmPassword').value;
      if(password !== confirmPassword){
        showNotification('Passwords do not match', 'error');
        return;
      }

      const users = getUsers();
      if(users.find(u => u.email === email)){
        showNotification('Email already registered', 'error');
        return;
      }

      const newUser = {
        id: `U${String(users.length + 1).padStart(3, '0')}`,
        name,
        email,
        password,
        phone: mobile || '',
        role: 'user'
      };
      users.push(newUser);
      saveUsers(users);
      setCurrentUser(newUser);
      showNotification('Registration successfully!');
      setTimeout(() => window.location.href ='index.html', 1000);
    });
  }
}

// ----------Search Page & Booking Modal---------- 
if(window.location.pathname.includes('search.html')){
  const searchForm = $id('trainSearchForm');
  const searchResults = $id('searchResults');
  const bookingModal = $id('bookingModal');

  // Set default date
  const searchDate = $id('searchDate');
  if(searchDate){
    const today = new Date().toISOString().split('T')[0];
    searchDate.value = today;
    searchDate.min = today;
  }

  // Load search params 
  const savedParams = localStorage.getItem('searchParams');
  if(savedParams){
    const params = JSON.parse(savedParams);
    if($id('searchFrom')) $id('searchFrom').value = params.from || '';
    if($id('searchTo')) $id('searchTo').value = params.to || '';
    if($id('searchDate')) $id('searchDate').value = params.date || '';
    localStorage.removeItem("searchParams");

    if(params.from && params.to && params.date) searchTrains(params.from, params.to, params.date);
  }

  // Station Suggestions 
  const fromInput = $id('searchFrom');
  const toInput = $id('searchTo');
  const fromSuggestions = $id('fromSuggestions');
  const toSuggestions = $id('toSuggestions');

  function showSuggetions(input, suggestionsDiv, value){
    if(!value){
      if(suggestionsDiv) suggestionsDiv.classList.remove('active'); return;
    }
    const filtered = stations.filter(s => s.toLowerCase().includes(value.toLowerCase()));
    if(filtered.length && suggestionsDiv){
      suggestionsDiv.innerHTML = filtered.map(s => `
        <div class="suggestion-item" onclick="selectStation('${input.id}', '${s}')">${s}</div>
      `).join('');
      suggestionsDiv.classList.add('active');
    } else{
      suggestionsDiv.classList.remove('active');
    }
  }

  if(searchForm){
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const from = $id('searchFrom').value;
      const to = $id('searchTo').value;
      const date = $id('searchDate').value;
      const classType = $id('searchClass').value;
      searchTrains(from, to, date, classType);
    });
  }

  if(fromInput) fromInput.addEventListener('input', (e) => showSuggetions(fromInput, fromSuggestions, e.target.value));
  if(toInput) toInput.addEventListener('input', (e) => showSuggetions(toInput, toSuggestions, e.target.value));
  
  window.selectStation = function(inputId, station){
    const el = $id(inputId);
    if(el) el.value = station;
    document.querySelectorAll('.suggestions').forEach(s => s.classList.remove('active'));
  };

  // Close suggestions when clicking outside
  document.addEventListener('click', (e) =>{
    if(e.target.classList.contains('close')){
      e.target.closest('.modal').classList.remove('active');
    }
  });

  // SearchByNumber button 
  const searchByNumber = $id('searchByNumber');
  if(searchByNumber){
    searchByNumber.addEventListener('click', () => {
      
    });
  }

  // Booking modal elements
  // We'll create seatCount input dynamically if not present
  const bookingDetails= $id('bookingDetails');
  const passengerForm = $id('passengerForm');
  const totalFareEl = $id('totalFare');
  let bookingModalEl  = $id('bookingModal');

  // Close madal (close button element with class 'close' inside)
  document.getElementById('click', (e) => {
    if(e.target.classList && e.target.classList.contains('close')){
      const modal = e.target.closest('.modal');
      if(modal) modal.classList.remove('active');
    }
  });

  // openBookingModal - show train details and seatClass options 
  window.openBookingModal = function(trainId, date){
    const currentUser = getCurrentUser();
    if(!currentUser){
      showNotification('Please login to book tickets', 'error');
      setTimeout(() => window.location.href ='auth.html', 1500);
      return;
    }

    ensureSeatMaps();
    const trains = getTrains();
    currentTrain = trains.find(t => t.id === trainId);
    if(!currentTrain){ showNotification('Train not found', 'error'); return; } 

    // populated booking details
    if(bookingDetails){
      bookingDetails.innerHTML = `
        <div class="booking-info">
          <h3>${currentTrain.name}(${currentTrain.from})</h3>
          <p>${currentTrain.from} → ${currentTrain.to}</p>
          <p>Date: ${formatDate(date)}</p>
          <p>Departure: ${currentTrain.departure} | Arrival: ${currentTrain.arrival}</p>
        </div>
      `;
    }

    // Populated class options with available seats 
    const seatClassEl = $id('seatClass');
    if(seatClassEl){
      seatClassEl.innerHTML = Object.entries(currentTrain.classes || {}).map(([cls, info]) => `
        <option value="${cls}" ${info.available === 0 ? 'disabled' : ''}>${cls} - ₹${info.fare} (${info.available} seats available)</option>
      `).join('');
      // trigger fare update 
      const sel = seatClassEl.value;
      if(sel && totalFareEl && currentTrain.classes[sel]) totalFareEl.textContent = `₹${currentTrain.classes[sel].fare}`;
    }

    // Add seatCount input dynamically 
    let seatCountInput = $id('seatCount');
    if(!seatCountInput){
      const seatCountWrap = document.createElement('div');
      seatCountWrap.className = 'form-group';
      seatCountWrap.innerHTML = `
        <label for="seatCount">Number of Seats (max ${MAX_SEATS_PER_BOOKING})</label>
        <input type="number" id="seatCount" min="1" max="${MAX_SEATS_PER_BOOKING}" value="1" required>
      `;
      // insert before booking-summary (if exists) or end of form
      const passengerFormEl = $id('passengerForm');
      const ref = passengerFormEl ? passengerFormEl.querySelector('.booking-summary') : null;
      if(ref && ref.parentNode) ref.parentNode.insertBefore(seatCountWrap, ref);
      else if(passengerFormEl) passengerFormEl.insertBefore(seatCountWrap, passengerFormEl.firstChild);
    }
    // Add event listener for seatCount
    seatCountInput = $id('seatCount');
    seatCountInput.addEventListener('input', updateFareDisplay);


    if(bookingModalEl){
      bookingModalEl.dataset.date = date;
      bookingModalEl.classList.add('active');
    }
  };

  // Update fare when class or seatCount changes
  function updateFareDisplay(){
    const seatClassSel = $id('seatClass');
    const seatCountInput = $id('seatCount');
    if(!currentTrain || !seatClassSel || !totalFareEl) return;
    const cls = seatClassSel.value;
    const count = seatCountInput ? parseInt(seatCountInput.value, 10) || 1 : 1;
    const farePer = currentTrain.classes && currentTrain.classes[cls] ? currentTrain.classes[cls].fare : 0;
    totalFareEl.textContent = `₹${farePer * count}`;
  }

  // Attach change listeners
  if($id('seatClass')) $id('seatClass').addEventListener('change', updateFareDisplay);

  // passengerForm submission (booking)
  if(passengerForm){
    passengerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const currentUser = getCurrentUser();
      if(!currentUser){
        showNotification('Please login to book tickets', 'error');
        setTimeout(() => window.location.href = 'auth.html', 800);
        return
      }
      if(!currentTrain){
        showNotification('Train not selected', 'error');
        return;
      }

      const passengerName = $id('passengerName').value.trim();
      const passengerAge = parseInt($id('passengerAge').value, 10);
      const passengerGender = $id('passengerGender').value;
      const selectedClass = $id('seatClass').value;
      const seatCountInput = $id('seatCount');
      const seatCount = seatCountInput ? Math.min(MAX_SEATS_PER_BOOKING, Math.max(1, parseInt(seatCountInput.value, 10) || 1)) : 1;
      const date = bookingModalEl ? bookingModalEl.dataset.date : new Date().toISOString().split('T')[0];

      // ensure seat maps exist
      ensureSeatMaps();
      const trains = getTrains();
      const trainIndex = trains.findIndex(t => t.id === currentTrain.id);
      if(trainIndex === -1){
        showNotification('Train not found', 'error'); 
        return;
      }
      const trainObj = trains[trainIndex];
      const classObj = trainObj.classes[selectedClass];
      if(!classObj){
        showNotification('Selected class not available', 'error');
        return;
      }

      if(classObj.available < seatCount){
        showNotification(`Only ${classObj.available} seats available in ${selectedClass}`, 'error');
        return;
      }

      // find consecutive seats
      const seatIndices = findConsecutiveSeats(classObj.seats, seatCount);
      let allocatedIndices = null;
      let usedConsecutive = true;

      if(!seatIndices){
        // try any seats
        const any = findAnySeats(classObj.seats, seatCount);
        if(any){
          allocatedIndices = any;
          usedConsecutive = false;
        } else{
          showNotification('Unable to find required seats together or apart', 'error');
          return;
        }
      } else{
        allocatedIndices = seatIndices;
      }

      // mark seats as booked
      allocatedIndices.forEach(idx => {
        classObj.seats[idx] = 1;
      });

      // update available
      classObj.available = classObj.seats.reduce((s, v) => s + (v === 0 ? 1 : 0), 0);
      trains[trainIndex] = trainObj;
      saveTrains(trains);
      
      // prepare seat labels
      const seatLabels = allocatedIndices.map(idx => seatLabel(selectedClass, idx));

      // compute fare
      const farePerSeat = classObj.fare || 0;
      const totalFare = farePerSeat * seatCount;

      // create booking object (consistent keys)
      const bookings = getBookings();
      const newBooking = {
        id: generateBookingId(),
        pnr: generatePNR(),
        userId: currentUser.id,
        trainId: currentTrain.id,
        trainNumber: currentTrain.number,
        trainName: currentTrain.name,
        from: currentTrain.from,
        to: currentTrain.to,
        date: date,
        departure: currentTrain.departure,
        arrival: currentTrain.arrival,
        passenger: {
          name: passengerName,
          age: passengerAge,
          gender: passengerGender
        },
        class: selectedClass,
        seats: seatLabels,
        seatIndices: allocatedIndices,
        seatCount: seatCount,
        fare: totalFare,
        status: 'confirmed',
        bookingDate: new Date().toISOString()
      };

      // push booking & save
      bookings.push(newBooking);
      saveBookings(bookings);

      showNotification(`Ticket booked successfully. PNR: ${newBooking.pnr}`);
      if(bookingModalEl) bookingModalEl.classList.remove('active');

      // redirect to booking after brief delay
      setTimeout(() => window.location.href = 'booking.html', 1900);
    })
  }
}


// ----------searchTrains rendered----------
function searchTrains(from, to, date, classType = 'all'){
  ensureSeatMaps();
  const trains = getTrains();
  let results = trains.filter(train => (train.from || '').toLowerCase().includes((from || '').toLowerCase()) && (train.to || '').toLowerCase().includes((to || '').toLowerCase()));

  if(classType && classType !== 'all') results = results.filter(train => train.classes && train.classes[classType]);

  const searchResults = $id('searchResults');

  if(!results || results.length === 0){
    if(searchResults) searchResults.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🔍</span>
        <h3>No Trains Found</h3>
        <p>Try different stations or dates</p>
      </div>
    `;
    return;
  }

  if(searchResults){
    searchResults.innerHTML = results.map(train => {
      const classHtml = Object.entries(train.classes || {}).map(([cls, info]) => {
        const status = info.available > 20 ? 'available' : info.available > 0 ? 'limited' : 'unavailable';
        return `<span class="class-badge ${status}">${cls}: ${info.available > 0 ? `₹ ${info.fare}` : 'Full'}</span>`;
      }).join('');
  
      return `
        <div class="train-card">
          <div class="train-card-header">
            <h3>${train.name}</h3>
            <span class="train-number">#${train.number}</span>
          </div>
          <div class="train-card-body">
            <div class="station-info from">
              <div class="station-name">${train.from}</div>
              <div class="station-time">${train.departure}</div>
            </div>
            <div class="journey-duration">
              <div class="duration-line"></div>
              <div class="duration-text">${train.duration}h</div>
            </div>
            <div class="station-info to">
              <div class="station-name">${train.to}</div>
              <div class="station-time">${train.arrival}</div>
            </div>
          </div>
          <div class="train-card-footer">
            <div class="class-options">${classHtml}</div>
            <button class="btn btn-primary" onclick="openBookingModal('${train.id}', '${date}')">Book Now</button>
          </div>
        </div>
      `;
    }).join('');
  }
}

// ----------Booking Page---------- 
if(window.location.pathname.includes('booking.html')){
  const currentUser = getCurrentUser();
  if(!currentUser){
    showNotification('Please login to view bookings', 'error');
    setTimeout(() => window.location.href = 'auth.html', 1500);
  } else{
    loadBookings('upcoming');

    // Tab switching 
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loadBookings(btn.dataset.tab);
      });
    });

    // Close modals
    document.querySelectorAll('.close').forEach(close => {
      close.addEventListener('click', () => {
        const modal = close.closest('.modal');
        modal.classList.remove('active');

        const seatCountInput = $id('seatCount');
        if(seatCountInput) seatCountInput.value = 1;

        updateFareDisplay();
      });
    });
  }
}

function loadBookings(status){
  const currentUser = getCurrentUser();
  const bookings = getBookings();
  const bookingList = $id('bookingList');
  const noBookings = $id('noBookings');

  if(!currentUser) return;

  let userBookings = bookings.filter(b => b.userId === currentUser.id);

  if(status === 'upcoming'){
    userBookings = userBookings.filter(b => b.status === 'confirmed');
  } else if(status === 'completed'){
    userBookings = userBookings.filter(b => {
      const bookingDate = new Date(b.date);
      return b.status === 'confirmed' && bookingDate < new Date();
    });
  } else if(status === 'cancelled'){
    userBookings = userBookings.filter(b => b.status === 'cancelled');
  }

  if(!bookingList || !noBookings) return;

  if(userBookings.length === 0){
    bookingList.style.display = 'none';
    noBookings.style.display = 'flex';
  } else{
    bookingList.style.display = 'flex';
    noBookings.style.display = 'none';

    bookingList.innerHTML = userBookings.map(booking => `
      <div class="booking-card">
        <div class="booking-header">
          <div class="pnr-badge">PNR: ${booking.pnr}</div>
          <span class="status-badge ${booking.status}">${booking.status.toLowerCase()}</span>
        </div>
        <h3>${booking.trainName}(${booking.trainNumber})</h3>
        <div class="booking-details">
          <div class="detail-item">
            <span class="detail-label">From</span>
            <span class="detail-value">${booking.from}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">To</span>
            <span class="detail-value">${booking.to}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Date</span>
            <span class="detail-value">${formatDate(booking.date)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Departure</span>
            <span class="detail-value">${booking.departure}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Passenger</span>
            <span class="detail-value">${booking.passenger.name}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Class</span>
            <span class="detail-value">${booking.class}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Seat</span>
            <span class="detail-value">${Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Fare</span>
            <span class="detail-value">₹${booking.fare}</span>
          </div>
        </div>
        <div class="booking-actions">
          <button class="btn btn-primary" onclick="viewTicket('${booking.id}')">View Ticket</button>
          ${booking.status === 'confirmed' ? `<button class="btn btn-danger" onclick="cancelBooking('${booking.id}')">Cancel Booking</button>` : ''}
        </div>
      </div>
    `).join('');
  }
}

// ----------Ticket view & cancel----------
window.viewTicket = function(bookingId){
  const bookings = getBookings();
  const booking = bookings.find(b => b.id === bookingId);
  if(!booking) return;
  const ticketDetails = $id('ticketDetails');
  if(!ticketDetails) return;

  const seatsHTML = Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats;

  ticketDetails.innerHTML = `
    <div class="ticket-details-border">
      <h2 class="ticket-details-title">E-Ticket</h2>
      <div class="ticket-details-grid">
        <div class="ticket-details-item"><strong>PNR:</strong> ${booking.pnr}</div>
        <div class="ticket-details-item"><strong>Status:</strong> <span class="status-badge${booking.status}"> ${booking.status}</span></div>
        <div class="ticket-details-item"><strong>Train:</strong> ${booking.trainName}</div>
        <div class="ticket-details-item"><strong>Number:</strong> ${booking.trainNumber}</div>
        <div class="ticket-details-item"><strong>From:</strong> ${booking.from}</div>
        <div class="ticket-details-item"><strong>To:</strong> ${booking.to}</div>
        <div class="ticket-details-item"><strong>Date:</strong> ${formatDate(booking.date)}</div>
        <div class="ticket-details-item"><strong>Departure:</strong> ${booking.departure}</div>
        <div class="ticket-details-item"><strong>Passenger:</strong> ${booking.passenger.name}</div>
        <div class="ticket-details-item"><strong>Age:</strong> ${booking.passenger.age}</div>
        <div class="ticket-details-item"><strong>Gender:</strong> ${booking.passenger.gender}</div>
        <div class="ticket-details-item"><strong>Class:</strong> ${booking.class}</div>
        <div class="ticket-details-item"><strong>Seat:</strong> ${seatsHTML}</div>
        <div class="ticket-details-item"><strong>Fare:</strong> ₹${booking.fare}</div>
      </div>
      <div class="ticket-details-footer">
       <p class="ticket-details-note">Carry a valid ID proof while travelling</p>
      </div>
    </div>
  `;
  const modal = $id('ticketModal');
  if(modal) modal.classList.add('active');
};

window.cancelBooking = function(bookingId){
  if(!confirm('Are you sure you want to cancel this booking?')) return;
    const bookings = getBookings();
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    if(bookingIndex === -1) return;
    const booking = bookings[bookingIndex];

    // mark cancelled
    bookings[bookingIndex].status = 'cancelled';
    saveBookings(bookings);

    // Restore seat availability
    const trains = getTrains();
    const trainIndex = trains.findIndex(t => t.id === booking.trainId);
    if(trainIndex !== -1){
      const train = trains[trainIndex];
      const classObj = train.classes[booking.class];
      if(classObj && Array.isArray(classObj.seats) && Array.isArray(booking.seatIndices)){
        booking.seatIndices.forEach(idx => {
          if(typeof idx === 'number' && idx >= 0 && idx < classObj.seats.length){
          classObj.seats[idx] = 0;
          }
        });

        // recalc available 
        classObj.available = classObj.seats.reduce((s, v) => s + (v === 0 ? 1 : 0), 0);
        trains[trainIndex] = train;
        saveTrains(trains);
      } else if(classObj && typeof classObj.available === "number"){
        // fallback if seatIndices missing - increment available by 1
        classObj.available = (classObj.available || 0) + (booking.seatCount || 1);
        saveTrains(trains);
      }
    }

    showNotification('Booking cancelled successfully');
    loadBookings('upcoming');
};

// ----------Admin Page----------
if(window.location.pathname.includes('admin.html')){
  const currentUser = getCurrentUser();

  // Check if user is admin
  if(!currentUser || currentUser.role !== 'admin'){
    showNotification('Access denied. Admin only.', 'error');
    setTimeout(() => window.location.href = 'index.html', 1500);
  } else{
    loadAdminData('dashboard');

    // Close modals
    document.querySelectorAll('.close').forEach(close => {
      close.addEventListener('click', () => {
        close.closest('.modal').classList.remove('active');
      });
    });

    // Admin Tabs switching
    const adminTabBtns = document.querySelectorAll('.admin-tab-btn');
    adminTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        adminTabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.admin-content').forEach(c => c.classList.remove('active'));
        const id = `admin${btn.dataset.tab.charAt(0).toUpperCase() + btn.dataset.tab.slice(1)}`;
        const el = $id(id);
        if(el) el.classList.add('active');
        loadAdminData(btn.dataset.tab);
      });
    });

    // Add train button 
    const addTrainBtn = $id('addTrainBtn');
    if(addTrainBtn){
      addTrainBtn.addEventListener('click', () => {
        $id('addTrainModal').classList.add('active');
      });
    }

    // Add train form
    const addTrainForm = $id('addTrainForm');
    if(addTrainForm){
      addTrainForm.addEventListener('submit', (e) =>{
        e.preventDefault();
        const trains = getTrains();
        const newTrain = {
          id: `T${String(trains.length + 1).padStart(3, '0')}`,
          number: $id('trainNumber').value,
          name: $id('trainName').value,
          from: $id('trainFrom').value,
          to: $id('trainTo').value,
          departure: $id('trainDeparture').value,
          arrival: $id('trainArrival').value,
          duration: parseFloat($id('trainDuration').value),
          days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          classes: {
            "1A": { available: 18, fare: 2000, totalSeats: 18 },
            "2A": { available: 54, fare: 1500, totalSeats: 54 },
            "3A": { available: 64, fare: 1000, totalSeats: 64 },
            "SL": { available: 200, fare: 500, totalSeats: 200 }
          },
          route: []
        };

        // ensure seats created
        Object.values(newTrain.classes).forEach(c => {
          c.seats = new Array(c.totalSeats).fill(0);
        });
        trains.push(newTrain);
        saveTrains(trains);
        showNotification('Train added successfully!');
        $id('addTrainModal').classList.remove('active');
        addTrainForm.reset();
        loadAdminData('trains');
      });
    }
  }
}

// -----------Admin data loader-----------
function loadAdminData(tab){
  if(tab === 'trains'){
    const trains = getTrains();
    const trainsList = $id('trainsList');
    if(!trainsList) return;
      trainsList.innerHTML = `
        <div class="admin-table">
          <table>
            <thead>
              <tr>
                <th>Number</th>
                <th>Name</th>
                <th>Route</th>
                <th>Departure</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${trains.map(train => `
                <tr>
                  <td>${train.number}</td>
                  <td>${train.name}</td>
                  <td>${train.from} → ${train.to}</td>
                  <td>${train.departure}</td>
                  <td><button class="btn btn-danger" onclick=deleteTrain('${train.id}')>Delete</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
  } else if(tab === 'bookings'){
    const bookings = getBookings();
    const allBookingsList = $id('allBookingsList');
    if(!allBookingsList) return;
      allBookingsList.innerHTML = `
        <div class="admin-table">
          <table>
            <thead>
              <tr>
                <th>PNR</th>
                <th>Train</th>
                <th>Passenger</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${bookings.map(booking => `
                <tr>
                  <td>${booking.pnr}</td>
                  <td>${booking.trainName}</td>
                  <td>${booking.passenger && booking.passenger.name}</td>
                  <td>${formatDate(booking.date)}</td>
                  <td><span class="status-badge${booking.status}">${booking.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
  } else if(tab === 'users'){
    const users = getUsers();
    const usersList = $id('usersList');
    if(!usersList) return;
    usersList.innerHTML = `
      <div class="admin-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(user => `
              <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.phone || '-'}</td>
                <td>${user.role || 'user'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
}

window.deleteTrain = function(trainId){
  if(!confirm('Are you sure you want to delete this train?')) return;
    const trains = getTrains().filter(t => t.id !== trainId);
    saveTrains(trains);
    showNotification('Train deleted successfully');
    loadAdminData('trains');
};

// ----------Tracking Page---------- 
if(window.location.pathname.includes('tracking.html')){
  const trackingForm = $id('trackingForm');
  const trackingResults = $id('trackingResults');
  const noTracking = $id('noTracking');

  if(trackingForm){
    trackingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $id('trackTrainNumber').value.trim();
      trackTrain(input);
    });
  }

  function trackTrain(input){
    const bookings = getBookings();
    const trains = getTrains();
    let train = null;
    let booking = null;

    // Check PNR length === 10 (as in geneartePNR)
    if(input.length === 10 && /^\d+$/.test(input)){
      booking = bookings.find(b => b.pnr === input);
      if(booking) train = trains.find(t => t.id === booking.trainId);
    } else{
      train = trains.find(t => t.number === input || t.id === input);
    }

    if(!train){
      if(trackingResults) trackingResults.style.display = 'none';
      if(noTracking) noTracking.style.display = 'flex';
      return;
    }

    if(trackingResults) trackingResults.style.display = 'flex';
    if(noTracking) noTracking.style.display = 'none';

    // Display train info 
    $id('trackTrainName').textContent = train.name;
    $id('trackTrainNum').textContent = `#${train.number}`;
    $id('trackFromStation').textContent = train.from;
    $id('trackToStation').textContent = train.to;

    startLiveTracking(train);
  }

  function startLiveTracking(train){
    if(trackingInterval) clearInterval(trackingInterval);

    let currentStationIndex = Math.floor(Math.random() * Math.max(1, train.route.length));
    let delay = Math.floor(Math.random() * 30);

    function updateTracking(){
      const currentStation = train.route[Math.max(0, Math.min(train.route.length -1), currentStationIndex)];
      const nextStation = train.route[Math.min(train.route.length - 1, currentStationIndex + 1)];
      const status = delay > 15 ? 'Delayed' : delay > 5 ? 'Running Late' : 'On Time';

      const statusBadge = $id('trainStatus');
      if(statusBadge){
        statusBadge.textContent = status;
        statusBadge.className = `status-badge ${status === 'On Time' ? 'confirmed' : 'status' === 'Running Late' ? 'status-badge' : 'cancelled'}`;
      } 

      // Update current location 
      const currentLocationEl = $id('currentLocation');
      if(currentLocationEl) currentLocationEl.textContent = currentStation ? currentStation.station : train.from;

      const lastUpdatedEl = $id('lastUpdated');
      if(lastUpdatedEl) lastUpdatedEl.textContent = new Date().toLocaleTimeString();

      const delayTimeEL = $id('delayTime');
      if(delayTimeEL) delayTimeEL.textContent = delay > 0 ? `${delay} minutes` : 'On Time';

      // Calculate expected arrival 
      const expectedArrivalEl = $id('expectedArrival');
      if(expectedArrivalEl) expectedArrivalEl.textContent = nextStation ? (nextStation.arrival !== 'End' ? nextStation.arrival : nextStation.departure) : train.arrival;

      // Update stations list  
      const stationsList = $id('stationList');
      if(stationsList){
        stationsList.innerHTML = train.route.map((station, index) => {
          const statusClass = index < currentStationIndex ? 'completed' : index === currentStationIndex ? 'current' : '';
          return `
            <div class="station-item ${statusClass}">
              <div class="station-name-time">
                <span>${station.station}</span>
                <span>${station.arrival !== 'Start' ? station.arrival : station.departure}</span>
              </div>
              <div class="station-platform">Platform ${station.platform}</div>
            </div>
          `;
        }).join('');
      }

      // Add live updates
      const liveUpdatesList = $id('liveUpdatesList');
      if(liveUpdatesList){
        const updates = [
        `Train departed from ${currentStation ? currentStation.station : train.from}`,
        `Currently between ${currentStation ? currentStation.station : train.from} and ${nextStation ? nextStation.station : train.to}`,
        `Expected to reach ${nextStation ? nextStation.station : train.to} at ${nextStation.arrival}`,
        delay > 0 ? `Running ${delay} minutes late` : 'Running on Time'
      ];
      liveUpdatesList.innerHTML = updates.map(update => `
        <div class="update-item">
          <div class="update-time">${new Date().toLocaleTimeString()}</div>
          <div class="update-message">${update}</div>
        </div>
      `).join('');
      } 
    }

    updateTracking();

    // Update every 30 aseconds
    trackingInterval = setInterval(() => {
      if(currentStationIndex < Math.max(0, train.route.length - 1)){
        currentStationIndex++;
        delay = Math.max(0, delay - Math.floor(Math.random() * 6));  // random change
      } else clearInterval(trackingInterval);
      updateTracking();
    }, 30000);
  }
}

// Initialize navigation on all pages 
updateNavigation();
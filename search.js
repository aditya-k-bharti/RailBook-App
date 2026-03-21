import { initializeData, getTrains, saveTrains, getBookings, saveBookings, getCurrentUser, generatePNR, generateBookingId, stations, validateCoupon, applyCoupon, getUsers, saveUsers, setCurrentUser, bookings } from './data.js';
import { showNotification, formatDate, $id } from './script.js';

const MAX_SEATS_PER_BOOKING = 6;
let currentTrain = null;
let appliedCoupon = null;
let pendingBookingData = null;

// Ensure seat maps
function ensureSeatMaps(){
  const trains = getTrains();
  let changed = false;
  trains.forEach(train => {
    if(!train.classes) return;
    Object.entries(train.classes).forEach(([cls, info]) => {
      const seatCount = info.totalSeats || info.available || 0;
      if(!Array.isArray(info.seats) || info.seats.length !== seatCount){
        const seats = new Array(seatCount).fill(0);
        const bookings = getBookings();
        bookings.forEach(b => {
          if(b.trainId === train.id && b.class === cls && Array.isArray(b.seatIndices)){
            b.seatIndices.forEach(idx => { 
              if(idx >= 0 && idx < seats.length) seats[idx] = 1; 
            });
          }
        });
        info.seats = seats;
        const freeCount = seats.reduce((s, v) => s+ (v === 0 ? 1 : 0), 0);
        info.available = freeCount;
        changed = true;
      }
    });
  });
  if(changed) saveTrains(trains);
}

function findConsecutiveSeats(seatsArray, k){
  if(!Array.isArray(seatsArray)) return null;
  const n = seatsArray.length;
  if(k <= 0 || k > n) return null;
  let run = 0;
  for(let i = 0; i < n; i++){
    if(seatsArray[i] === 0) run++;
    else run = 0;
    if(run === k){
      const start = i - k + 1;
      return Array.from({ length: k }, (_, idx) => start + idx);
    }
  }
  return null;
}

function findAnySeats(seatsArray, k){
  const indices = [];
  for(let i = 0; i < seatsArray.length && indices.length < k; i++){
    if(seatsArray[i] === 0) indices.push(i);
  }
  return indices.length === k ? indices: null;
}

function seatLabel(cls, idx){
  return `${cls}-${idx + 1}`;
}

// Set default date
const searchDate = $id('searchDate');
if(searchDate){
  const today = new Date().toISOString().split('T')[0];
  searchDate.value = today;
  searchDate.min = today;
}

// Set default dates for modal search forms
const numberSearchDate = $id('numberSearchDate');
const nameSearchDate = $id('nameSearchDate');
if(numberSearchDate){
  const today = new Date().toISOString().split('T')[0];
  numberSearchDate.value = today;
  numberSearchDate.min = today;
}
if(nameSearchDate){
  const today = new Date().toISOString().split('T')[0];
  nameSearchDate.value = today;
  nameSearchDate.min = today;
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

function showSuggestions(input, suggestionsDiv, value){
  if(!value){
    if(suggestionsDiv) suggestionsDiv.classList.remove('active');
    return;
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

if(fromInput) fromInput.addEventListener('input', (e) => showSuggestions(fromInput, fromSuggestions, e.target.value));
if(toInput) toInput.addEventListener('input', (e) => showSuggestions(toInput, toSuggestions, e.target.value));

window.selectStation = function(inputId, station){
  const el = $id(inputId);
  if(el) el.value = station;
  document.querySelectorAll('.suggestions').forEach(s => s.classList.remove('active'));
};

// Search Form
const searchFrom = $id('trainSearchForm');
if(searchFrom){
  searchFrom.addEventListener('submit', (e) => {
    e.preventDefault();
    const from = $id('searchFrom').value;
    const to = $id('searchTo').value;
    const date = $id('searchDate').value;
    const classType = $id('searchClass').value;
    searchTrains(from, to, date, classType);
  });
}

// Search by Train Number Modal
const searchByNumberBtn = $id('searchByNumber');
const searchNumberModal = $id('searchNumberModal');
if(searchByNumberBtn){
  searchByNumberBtn.addEventListener('click', () => {
    if(searchNumberModal) searchNumberModal.classList.add('active');
  });
}

const trainNumberForm = $id('trainNumberForm');
if(trainNumberForm){
  trainNumberForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const trainNumber = $id('trainNumber').value.trim();
    const date = $id('numberSearchDate').value;
    searchByTrainNumber(trainNumber, date);
    if(searchNumberModal) searchNumberModal.classList.remove('active');
  });
}

// Search by Train Name Modal
const searchByNameBtn = $id('searchByName');
const searchNameModal = $id('searchNameModal');
if(searchByNameBtn){
  searchByNameBtn.addEventListener('click', () => {
    if(searchNameModal) searchNameModal.classList.add('active');
  });
}

const trainNameForm = $id('trainNameForm');
if(trainNameForm){
  trainNameForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const trainName = $id('trainName').value.trim();
    const date = $id('nameSearchDate').value;
    searchByTrainName(trainName, date);
    if(searchNameModal) searchNameModal.classList.remove('active');
  });
}

function searchByTrainNumber(trainNumber, date){
  ensureSeatMaps();
  const trains = getTrains();
  const results = trains.filter(train => train.number && train.number.includes(trainNumber));

  if(results.length === 0){
    showNotification(`No train found with number: ${trainNumber}`, 'error');
    displayEmptyState('No Train Found', `Train number "${trainNumber}" does not exist`);
    return;
  }

  showNotification(`Found ${results.length} train(s) with number: ${trainNumber}`);
  displayResults(results, date);
}

function searchByTrainName(trainName, date){
  ensureSeatMaps();
  const trains = getTrains();
  const results = trains.filter(train => train.name.toLowerCase().includes(trainName.toLowerCase()));

  if(results.length === 0){
    showNotification(`No train found with name: ${trainName}`, 'error');
    displayEmptyState('No train Found', `No trains matching "${trainName}" found`);
    return;
  }

  showNotification(`Found ${results.length} train(s) matching: ${trainName}`);
  displayResults(results, date);
}

function displayEmptyState(title, message){
  const searchResults = $id('searchResults');
  if(searchResults){
    searchResults.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🔍</span>
        <h3>${title}</h3>
        <p>${message}</p>
      </div>
    `;
  }
}

function displayResults(results, date){
  const searchResults = $id('searchResults');
  if(searchResults){
    searchResults.innerHTML = results.map(train => {
      const classHtml = Object.entries(train.classes || {}).map(([cls, info]) => {
        const status = info.available > 20 ? 'available' : info.available > 0 ? 'limited' : 'unavailable';
        return `<span class="class-badge ${status}">${cls} : ${info.available > 0 ? `₹ ${info.fare}` : 'Full'}</span>`;
      }).join('');

      return `
        <div class="train-card">
          <div class="train-card-header">
            <div class="train-info">
              <h3>${train.name}</h3>
              <span class="train-number">#${train.number}</span>
            </div>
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

  displayResults(results, date)
}

// Generate passenger forms dynamically
function generatePassengerForms(count){
  const container = $id('passengerContainer');
  if(!container) return;

  container.innerHTML = '';
  for(let i = 0; i < count; i++){
    const passengerDiv = document.createElement('div');
    passengerDiv.className = 'passenger-form-group';
    passengerDiv.innerHTML = `
      <h4>Passenger ${i + 1}</h4>
      <div class="form-group">
        <label for="passengerName${i}">Name</label>
        <input type="text" id="passengerName${i}" placeholder="Enter passenger name" required>
      </div>
      <div class="form-group">
        <label for="passengerAge${i}">Age</label>
        <input type="number" id="passengerAge${i}" min="1" max="120" placeholder="Enter age" required>
      </div>
      <div class="form-group">
        <label for="passengerGender">Gender</label>
        <select id="passengerGender${i}" required>
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </div>
    `;
    container.appendChild(passengerDiv);
  }
}

// Booking modal
window.openBookingModal = function(trainId, date){
  ensureSeatMaps();
  const trains = getTrains();
  currentTrain = trains.find(t => t.id === trainId);
  if(!currentTrain){ 
    showNotification('Train not found', 'error');
    return;
  }

  appliedCoupon = null;
  const couponMessage = $id('couponMessage');
  const discountRow = $id('discountRow');
  if(couponMessage) couponMessage.textContent = '';
  if(discountRow) discountRow.classList.add('hidden');

  const bookingDetails = $id('bookingDetails');
  if(bookingDetails){
    bookingDetails.innerHTML = `
      <div class="booking-info">
        <h3>${currentTrain.name} (${currentTrain.number})</h3>
        <p>${currentTrain.from} → ${currentTrain.to}</p>
        <p>Date: ${formatDate(date)}</p>
        <p>Departure: ${currentTrain.departure} | Arrival: ${currentTrain.arrival}</p>
      </div>
    `;
  }

  const seatClassEl = $id('seatClass');
  const totalFareEl = $id('totalFare')
  if(seatClassEl){
    seatClassEl.innerHTML = Object.entries(currentTrain.classes || {}).map(([cls, info]) => `
      <option value="${cls}" ${info.available === 0 ? 'disabled' : ''}>${cls} - ₹${info.fare} (${info.available} seats available)</option>
    `).join('');
    const sel = seatClassEl.value;
    if(sel && totalFareEl && currentTrain.classes[sel]) totalFareEl.textContent = `₹${currentTrain.classes[sel].fare}`;
  }

  let seatCountInput = $id('seatCount');
  if(!seatCountInput){
    seatCountInput.value = 1;
    generatePassengerForms(1);
  }

  updateFareDisplay();

  const bookingModalEl = $id('bookingModal');
  if(bookingModalEl){
    bookingModalEl.dataset.date = date;
    bookingModalEl.classList.add('active');
  }
};

// Seat count change handler
const seatCountInput = $id('seatCount');
if(seatCountInput){
  seatCountInput.addEventListener('input', (e) => {
    const count = Math.min(MAX_SEATS_PER_BOOKING, Math.max(1, parseInt(e.target.value, 10) || 1));
    if(count !== parseInt(e.target.value, 10)){
      e.target.value = count;
    }
    generatePassengerForms(count);
    updateFareDisplay();
  });
}

// Class change handler
if($id('seatClass')){
  $id('seatClass').addEventListener('change', updateFareDisplay);
}

function updateFareDisplay(){
  const seatClassSel = $id('seatClass');
  const seatCountInput = $id('seatCount');
  const baseFareEl = $id('baseFare');
  const discountAmountEl = $id('discountAmount');
  const totalFareEl = $id('totalFare');
  const discountRow = $id('discountRow');
  if(!currentTrain || !seatClassSel || !totalFareEl) return;
  const cls = seatClassSel.value;
  const count = seatCountInput ? parseInt(seatCountInput.value, 10) || 1 : 1;
  const farePer = currentTrain.classes && currentTrain.classes[cls] ? currentTrain.classes[cls].fare : 0;
  const baseFare = farePer * count;

  baseFareEl.textContent = `₹${baseFare}`;
  
  let finalFare = baseFare;
  if(appliedCoupon){
    const discount = Math.floor(baseFare * appliedCoupon.discount / 100);
    finalFare = baseFare - discount;
    if(discountAmountEl) discountAmountEl.textContent = `₹${discount}`;
    if(discountRow) discountRow.classList.remove('hidden');
  } else{
    if(discountRow) discountRow.classList.add('hidden');
  }

  totalFareEl.textContent = `₹${finalFare}`;
}

// Apply Coupon Code
const applyCouponBtn = $id('applyCouponCode');
if(applyCouponBtn){
  applyCouponBtn.addEventListener('click', () => {
    const couponCodeInput = $id('couponCode');
    const couponMessage = $id('couponMessage');

    if(!couponCodeInput || !couponMessage) return;

    const code = couponCodeInput.value.trim();
    if(!code){
      couponMessage.textContent = 'Please enter a coupon code';
      couponMessage.style.color = 'var(--danger-color)';
      return;
    }

    const result = validateCoupon(code);
    if(result.valid){
      appliedCoupon = result.coupon;
      couponMessage.textContent = `Coupon applied! ${result.coupon.discount}% discount`;
      couponMessage.style.color = 'var(--secondary-color)';
      updateFareDisplay();
    } else{
      appliedCoupon = null;
      couponMessage.textContent = result.message;
      couponMessage.style.color = 'var(--danger-color)';
      updateFareDisplay();
    }
  });
}

// Passenger form submission
const passengerForm = $id('passengerForm');
if(passengerForm){
  passengerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const currentUser = getCurrentUser();

    if(!currentTrain){
      showNotification('Train not selected', 'error');
      return;
    }

    const selectedClass = $id('seatClass').value;
    const seatCountInput = $id('seatCount');
    const seatCount = seatCountInput ? Math.min(MAX_SEATS_PER_BOOKING, Math.max(1, parseInt(seatCountInput.value, 10) || 1)) : 1;
    const bookingModalEl = $id('bookingModal');
    const date = bookingModalEl ? bookingModalEl.dataset.date : new Date().toISOString().split('T')[0];

    const passengers = [];
    for(let i = 0; i < seatCount; i++){
      const name = $id(`passengerName${i}`).value.trim();
      const age = parseInt($id(`passengerAge${i}`).value, 10);
      const gender = $id(`passengerGender${i}`).value;
      passengers.push({ name, age, gender });
    }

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

    const seatIndices = findConsecutiveSeats(classObj.seats, seatCount);
    let allocatedIndices = null;

    if(!seatIndices){
      const any = findAnySeats(classObj.seats, seatCount);
      if(any){
        allocatedIndices = any;
      } else{
        showNotification('Unable to find required seats', 'error');
        return;
      }
    } else{
      allocatedIndices = seatIndices;
    }

    allocatedIndices.forEach(idx => {
      classObj.seats[idx] =1;
    });

    classObj.available = classObj.seats.reduce((s, v) => s + (v === 0 ? 1 : 0), 0);
    trains[trainIndex] = trainObj;
    saveTrains(trains);

    const seatLabels = allocatedIndices.map(idx => seatLabel(selectedClass, idx));
    const farePerSeat = classObj.fare || 0;
    const baseFare = farePerSeat * seatCount;
    let totalFare = baseFare;
    let discount = 0;

    if(appliedCoupon){
      const result = applyCoupon(appliedCoupon.code);
      if(result.valid){
        discount = Math.floor(baseFare * result.discount / 100);
        totalFare = baseFare - discount;
      }
    }

    const pnr = generatePNR();
    if(!currentUser || !currentUser.email || !currentUser === 'guest@railbook.com'){
      // Store booking data for guest registration
      pendingBookingData = {
        id: generateBookingId(),
        pnr: pnr,
        trainId: currentTrain.id,
        trainNumber: currentTrain.number,
        trainName: currentTrain.name,
        from: currentTrain.from,
        to: currentTrain.to,
        date: date,
        departure: currentTrain.departure,
        arrival: currentTrain.arrival,
        passengers: passengers,
        class: selectedClass,
        seats: seatLabels,
        seatIndices: allocatedIndices,
        seatCount: seatCount,
        baseFare: baseFare,
        discount: discount,
        fare: totalFare,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        status: 'confirmed',
        bookingDate: new Date().toISOString()
      };

      if(bookingModalEl) bookingModalEl.classList.remove('active');
      const guestModal = $id('guestRegistrationModal');
      if(guestModal) guestModal.classList.add('active');
    } else{
      // User is already Logged in, complete booking directly
      const bookingData = {
        id: generateBookingId(),
        pnr: pnr,
        userId: currentUser.id,
        trainId: currentTrain.id,
        trainNumber: currentTrain.number,
        trainName: currentTrain.name,
        from: currentTrain.from,
        to: currentTrain.to,
        date: date,
        departure: currentTrain.departure,
        arrival: currentTrain.arrival,
        passengers: passengers,
        class: selectedClass,
        seats: seatLabels,
        seatIndices: allocatedIndices,
        seatCount: seatCount,
        baseFare: baseFare,
        discount: discount,
        fare: totalFare,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        status: 'confirmed',
        bookingDate: new Date().toISOString()
      };
      completeBooking(bookingData);
    }
  });
}

// Guest registration form
const guestRegistrationForm = $id('guestRegistrationForm');
if(guestRegistrationForm){
  guestRegistrationForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = $id('guestName').value.trim();
    const email = $id('guestEmail').value.trim();
    const mobile = $id('guestMobile').value.trim();
    const password = $id('guestPassword').value;

    if(!name || !email || !mobile || !password){
      showNotification('Please fill all fields', 'error');
      return;
    }

    const users = getUsers();

    // Generate new user ID
    let lastIdNumber = 0;
    users.forEach(u => {
      if(u.id && u.id.startsWith('U')){
        const num = parseInt(u.id.replace('U', ''), 10);
        if(!isNaN(num)) lastIdNumber = Math.max(lastIdNumber, num);
      }
    });

    const nextUserId = `U${String(lastIdNumber + 1).padStart(3, '0')}`;

    const newUser = {
      id: nextUserId,
      name: name,
      email: email,
      phone: mobile,
      password: password,
      role: 'user', 
      bookings: 0,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);

    // Updating poending booking with new user ID
    if(pendingBookingData){
      pendingBookingData.userId = nextUserId;
    }

    const guestModal = $id('guestRegistrationModal');
    if(guestModal) guestModal.classList.remove('active');

    completeBooking(pendingBookingData);
  });
}

function completeBooking(bookingData){
  const bookings = getBookings();
  bookings.push(bookingData);
  saveBookings(bookings);

  const users = getUsers();
  const currentUser = getCurrentUser();

  if(currentUser){
    const index = users.findIndex(u => u.id === currentUser.id);
    if(index !== -1){
      users[index].bookings += 1;
      saveUsers(users);
      setCurrentUser(users[index]);
    }
  }

  const successPNR = $id('successPNR');
  if(successPNR) successPNR.textContent = bookingData.pnr;

  const successModal = $id('bookingSuccessModal');
  if(successModal) successModal.classList.add('active');

  showNotification(`Ticket booked successfully! PNR: ${bookingData.pnr}`);
}

//Booking success modal handlers
const viewTicketBtn = $id('viewTicketBtn');
if(viewTicketBtn){
  viewTicketBtn.addEventListener('click', () => {
    window.location.href = 'booking.html';
  });
}

const closeSuccessBtn = $id('closeSuccessBtn');
if(closeSuccessBtn){
  closeSuccessBtn.addEventListener('click', () => {
    const successModal = $id('bookingSuccessModal');
    if(successModal) successModal.classList.remove('active');
    window.location.reload();
  });
}
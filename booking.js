import { getBookings, saveBookings, getTrains, saveTrains, getCurrentUser} from './data.js';
import { showNotification, formatDate, $id } from './script.js'

let bookingToCancel = null;
let currentSortType = 'latest';

const currentUser = getCurrentUser();
if(!currentUser){
  showNotification('Please login to view booking', 'error');
  // setTimeout(() => window.location.href = 'auth.html', 1500);
} else {
  loadBookings('upcoming');

  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadBookings(btn.dataset.tab);
    });
  });
}


const toggleBtn = $id('sortToggleBtn');
const dropdown = $id('sortOptions');

toggleBtn?.addEventListener('click', () =>{
  dropdown.classList.toggle('hidden');
});

document.querySelectorAll('.sort-item').forEach(item =>{
  item.addEventListener('click', () =>{
    currentSortType = item.dataset.type;

    const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
    loadBookings(activeTab);
    dropdown.classList.add('hidden');
  });
});

document.addEventListener('click', (e) =>{
  if(!toggleBtn && dropdown && !toggleBtn.contains(e.target) && !dropdown.contains(e.target)){
    dropdown.classList.add('hidden');
  }
});

function getPassengers(booking){
  return booking.passengers || [];
}

function updateBookingStatuses(bookings){
  const today = new Date();
  today.setHours(0,0,0,0);

  return bookings.map(b =>{
    const journeyDate = new Date(b.date);
    journeyDate.setHours(0,0,0,0);

    if(journeyDate < today){
      b.status = 'completed';
    } else if(journeyDate >= today){
      if(b.status === 'pending'){
        b.status = 'pending';
      } else{
        b.status = 'confirmed';
      }
    }
    return b;
  });
}

function sortBookings(bookings, type){
  return bookings.sort((a,b) =>{
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);

    return type === 'latest' ? dateB - dateA : dateA - dateB;
  });
}

function loadBookings(status){
  const currentUser = getCurrentUser();
  const bookings = getBookings();
  const bookingList = $id('bookingList');
  const noBookings = $id('noBookings');

  if(!currentUser) return;

  let userBookings = bookings.filter(b => b.userId === currentUser.id);

  userBookings = updateBookingStatuses(userBookings);

  if(status === 'upcoming'){
    userBookings = userBookings.filter(b => b.status === 'confirmed' || b.status === 'pending');
  } else if(status === 'completed'){
    userBookings = userBookings.filter(b => b.status === 'completed');
  } else if(status === 'cancelled'){
    userBookings = userBookings.filter(b => b.status === 'cancelled');
  }

  userBookings = sortBookings(userBookings, currentSortType)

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
          <span class="status-badge ${booking.status}">${booking.status.toUpperCase()}</span>
        </div>
        <h3>${booking.trainName} (${booking.trainNumber})</h3>
        <div class="booking-details">
          <div class="detail-item">
            <span class="detail-label"><i class="bi bi-geo-alt"></i> From</span>
            <span class="detail-value">${booking.from}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="bi bi-geo-alt-fill"></i> To</span>
            <span class="detail-value">${booking.to}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="bi bi-calendar"></i> Date</span>
            <span class="detail-value">${formatDate(booking.date)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="bi bi-clock"></i> Departure</span>
            <span class="detail-value">${booking.departure}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="bi bi-person"></i> Passenger</span>
            <span class="detail-value">${getPassengers(booking).map(p => p.name).join(', ')}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="bi bi-tag"></i> Class</span>
            <span class="detail-value">${booking.class}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="bi bi-ticket"></i> Seat</span>
            <span class="detail-value">${Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="bi bi-currency-rupee"></i> Fare</span>
            <span class="detail-value">₹${booking.fare}</span>
          </div>
        </div>
        <div class="booking-actions">
          <button class="btn btn-primary" onclick="viewTicket('${booking.id}')"><i class="bi bi-eye"></i> View Ticket</button>
          ${booking.status === 'confirmed' ? `<button class="btn btn-danger" onclick="cancelBooking('${booking.id}')"><i class="bi bi-x-circle"></i> Cancel Booking</button>` : ''}
        </div>
      </div>
    `).join('');
  }
}

window.viewTicket = function(bookingId){
  const bookings = getBookings();
  const booking = bookings.find(b => b.id === bookingId);
  if(!booking) return;
  const ticketDetails = $id('ticketDetails');
  if(!ticketDetails) return;

  const seatsHTML = Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats;

  ticketDetails.innerHTML =`
    <div class="ticket-details-border">
      <h2 class="ticket-details-title">E-Ticket</h2>
      <div class="ticket-details-grid">
        <div class="ticket-details-item"><strong>PNR:</strong> ${booking.pnr}</div>
        <div class="ticket-details-item"><strong>Status:</strong> <span class="status-badge ${booking.status}">${booking.status.toUpperCase()}</span></div>
        <div class="ticket-details-item"><strong>Train:</strong> ${booking.trainName}</div>
        <div class="ticket-details-item"><strong>Number:</strong> ${booking.trainNumber}</div>
        <div class="ticket-details-item"><strong>From:</strong> ${booking.from}</div>
        <div class="ticket-details-item"><strong>To:</strong> ${booking.to}</div>
        <div class="ticket-details-item"><strong>Date of Journey:</strong> ${formatDate(booking.date)}</div>
        <div class="ticket-details-item"><strong>Departure:</strong> ${booking.departure}</div>
        ${getPassengers(booking).length ? getPassengers(booking).map((p, i) => `
          <div class="ticket-details-item">
            <strong>Passenger ${i + 1}:</strong> ${p.name} (${p.age}, ${p.gender})
          </div>
        `).join('') : `<div class="ticket-details-item">Passenger info not available</div>`}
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
  bookingToCancel = bookingId;
  $id('cancelConfirmModal').classList.add('active');
};

$id('confirmCancelBtn')?.addEventListener('click', () => {
  if(!bookingToCancel) return;

  const bookings = getBookings();
  const bookingIndex = bookings.findIndex(b => b.id === bookingToCancel);
  if(bookingIndex === -1) return;

  const booking = bookings[bookingIndex];
  bookings[bookingIndex].status = 'cancelled';
  saveBookings(bookings);

  // seat restore logic (same as pehle)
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
      classObj.available = classObj.seats.filter(s => s === 0).length;
      trains[trainIndex] = train;
      saveTrains(trains);
    } else if(classObj && typeof classObj.available === 'number'){
      classObj.available += (booking.seatCount || 1);
      saveTrains(trains);
    }
  }

  showNotification('Booking cancelled successfully');
  bookingToCancel = null;
  $id('cancelConfirmModal').classList.remove('active');
  loadBookings('upcoming');
});

$id('cancelCancelBtn')?.addEventListener('click', () => {
  bookingToCancel = null;
  $id('cancelConfirmModal').classList.remove('active');
});
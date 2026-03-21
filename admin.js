import{
  getCurrentUser,
  initializeData,
  getTrains,
  getUsers,
  getBookings,
  getCoupons,
  saveCoupons,
  saveTrains,
  generateCouponId,
  getWeeklyBookings,
  getMostBookedTrains
} from './data.js';

import{ showNotification, formatDate, $id } from './script.js'

/*==========================
Admin Security Check
============================*/

// const currentUser = getCurrentUser();
// if(!currentUser || currentUser.role !== 'admin'){
//   showNotification('Unauthorized Access! Admin login required.', 'error');
//   setTimeout(() => {
//     window.location.href = '../auth.js'
//   }, 1500);
// }

/*==========================
Sidebar Tab Switching
============================*/

const sidebarBtns = document.querySelectorAll('.sidebar-btn');
const adminContents = document.querySelectorAll('.admin-content');

sidebarBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    sidebarBtns.forEach(b => b.classList.remove('active'));
    adminContents.forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    const tab = btn.dataset.tab;
    $id(`admin${tab.charAt(0).toUpperCase() + tab.slice(1)}`).classList.add('active');

    if(tab === 'coupons') renderCoupons();
    if(tab === 'dashboard'){
      renderMonthlyBookingsChart();
      renderRevenueChart();
      renderWeeklyTrendsChart();
    }
    if(tab === 'trains') renderTrains();
    if(tab === 'users') renderUsers();
    if(tab === 'bookings') renderBookings();
  });
});

/*==========================
Dashboard Data
============================*/

function loadDashboard(){
  const trains = getTrains();
  const users = getUsers();
  const bookings = getBookings();

  $id('totalTrains').textContent = trains.length;
  $id('totalUsers').textContent = users.length;
  $id('totalBookings').textContent = bookings.length;

  const totalRevenue = bookings.reduce((sum, b) => sum + b.fare, 0);
  $id('totalRevenue').textContent = `₹${totalRevenue}`;

  renderPopularTrains();
  renderMonthlyBookingsChart();
  renderRevenueChart();
  renderWeeklyTrendsChart();
}

/*==========================
Manage Trains
============================*/

function renderTrains(){
  const tbody = $id('trainsTableBody');
  tbody.innerHTML = '';

  const trains = getTrains();

  trains.forEach((train, index)=> {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${train.number}</td>
      <td>${train.name}</td>
      <td>${train.from}</td>
      <td>${train.to}</td>
      <td>${train.departure}</td>
      <td>${train.arrival}</td>
      <td>${train.duration}</td>
      <td>
        <button class="btn btn-danger btn-sm" data-index="${index}">
          <i class="bi bi-trash"></i> Delete
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.btn-danger').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = btn.dataset.index;
      const trains = getTrains();
      trains.splice(index, 1);
      saveTrains(trains);
      renderTrains();
      showNotification('Train deleted successfully');
    });
  });
}

/*==========================
Users
============================*/

function renderUsers(){
  const tbody = $id('usersTableBody');
  tbody.innerHTML = ``;

  getUsers().forEach(user => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.phone}</td>
      <td>${user.bookings}</td>
      <td>${formatDate(user.joined)}</td>
      <td>
        <span class="status-badge status-active">${user.role}</span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/*==========================
Bookings
============================*/

function renderBookings(){
  const tbody = $id('bookingsTableBody');
  tbody.innerHTML = '';

  getBookings().forEach(b => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${b.id}</td>
      <td>${b.passengers && b.passengers.length > 0 ? b.passengers[0].name : 'N/A'}</td>
      <td>${b.trainName}</td>
      <td>${formatDate(b.date)}</td>
      <td>${formatDate(b.bookingDate)}</td>
      <td>${b.seatCount}</td>
      <td>₹${b.fare}</td>
      <td>
        <span class="status-badge status-${b.status}">
          ${b.status}
        </span>
      </td>
      <td>-</td>
    `;
    tbody.appendChild(tr);
  });
}

/*==========================
Most Booked Trains
============================*/

function renderPopularTrains(){
  const container = $id('popularTrains');
  if(!container) return;

  container.innerHTML = '';
  const popular = getMostBookedTrains();

  popular.forEach(t => {
    const card = document.createElement('div');
    card.className = 'popular-trains-card';
    card.innerHTML = `
      <h4>${t.name}</h4>
      <p>Total Bookings</p>
      <div class="bookings-count">${t.count}</div>
    `;
    container.appendChild(card);
  });
}

/*==========================
Coupons
============================*/

function renderCoupons(){
  const container = $id('couponsList');
  if(!container) return;
  container.innerHTML = '';

  getCoupons().forEach(c => {
    const card = document.createElement('div');
    card.className = 'coupon-card';
    card.innerHTML = `
      <div class="coupon-code">${c.code}</div>
      <div class="coupon-discount">${c.discount}% OFF</div>
      <div class="coupon-description">${c.description}</div>
      <div class="coupon-details">
        Used: ${c.currentUses}/${c.maxUses}<br>
        Expiry: ${formatDate(c.expiryDate)}<br>
        Status: <span class="status-badge ${c.active ? 'status-active' : 'status-cancelled'}">${c.active ? 'Active' : 'Inactive'}</span>
      </div>
      <div class="coupon-actions">
        <button class="btn btn-warning edit-coupon" data-id="${c.id}">
          <i class="bi bi-pencil"></i> Edit
        </button>
        <button class="btn btn-danger delete-coupon" data-id="${c.id}">
          <i class="bi bi-trash"></i> Delete
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  attachCouponEvents();
}

/*==========================
Add New Coupon
============================*/

$id('addCouponForm')?.addEventListener('submit', e => {
  e.preventDefault();

  const coupons = getCoupons();
  const newCoupon = {
    id: generateCouponId(),
    code: $id('couponCode').value.trim().toUpperCase(),
    discount: Number($id('couponDiscount').value),
    description: $id('couponDescription').value.trim(),
    expiryDate: $id('couponExpiry').value,
    maxUses: Number($id('couponMaxUses').value),
    currentUses: 0,
    active: true
  };

  coupons.push(newCoupon);
  saveCoupons(coupons);

  e.target.reset();
  $id('addCouponModal').classList.remove('active');

  renderCoupons();
  showNotification('Coupon added successfully');
})

/*==========================
Coupons (Edit/Delete)
============================*/

function attachCouponEvents(){
  /* ====== Edit ====== */
  document.querySelectorAll('.edit-coupon').forEach(btn => {
    btn.addEventListener('click', () => {
      const couponId = btn.dataset.id;
      const coupon = getCoupons().find(c => c.id === couponId);
      if(!coupon) return;

      $id('editCouponId').value = coupon.id;
      $id('editCouponCode').value = coupon.code;
      $id('editCouponDiscount').value = coupon.discount;
      $id('editCouponDescription').value = coupon.description;
      $id('editCouponExpiry').value = coupon.expiryDate;
      $id('editCouponMaxUses').value = coupon.maxUses;
      $id('editCouponActive').checked = coupon.active;
      $id('editCouponModal').classList.add('active');
    });
  });

  document.querySelectorAll('.delete-coupon').forEach(btn => {
    btn.addEventListener('click', () => {
      const couponId = btn.dataset.id;

      const modal = $id('deleteConfirmModal');
      const msg = $id('deleteMessage');
      msg.textContent = 'Are you sure you want to delete this coupon?';

      modal.classList.add('active');

      $id('confirmDeleteBtn').onclick = () => {
        let coupons = getCoupons();
        coupons = coupons.filter(c => c.id !== couponId);
        saveCoupons(coupons);

        modal.classList.remove('active');
        renderCoupons();
        showNotification('Coupon deleted successfully');
      };
    });
  });
}

/*==========================
Update Coupon
============================*/

$id('editCouponForm')?.addEventListener('submit', e => {
  e.preventDefault();

  const coupons = getCoupons();
  const index = coupons.findIndex(c => c.id === $id('editCouponId').value);
  if(index === -1) return;

  coupons[index] = {
    ...coupons[index],
    code: $id('editCouponCode').value.trim(),
    discount: Number($id('editCouponDiscount').value),
    description: $id('editCouponDescription').value.trim(),
    expiryDate: $id('editCouponExpiry').value,
    maxUses: Number($id('editCouponMaxUses').value),
    active: $id('editCouponActive').checked
  };

  saveCoupons(coupons);

  $id('editCouponModal').classList.remove('active');
  renderCoupons();
  showNotification('Coupon updated successfully');
});

/*==========================
Modals (Open/Close)
============================*/

function initModals(){
  document.querySelectorAll('[id$="Btn"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.id.replace('Btn', 'Modal');
      const modal = $id(modalId);
      if(modal) modal.classList.add('active');
    });
  });

  document.querySelectorAll('.close').forEach(close => {
    close.addEventListener('click', () => {
      close.closest('.modal').classList.remove('active');
    });
  });
}

/*==========================
Monthly Booking Chart
============================*/

function renderMonthlyBookingsChart(){
  const ctx = $id('bookingsChart');
  if(!ctx) return;

  const bookings = getBookings();
  const months = Array(12).fill(0);

  bookings.forEach(b => {
    const m = new Date(b.bookingDate).getMonth();
    months[m]++;
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      datasets: [{
        label: 'Bookings',
        data: months,
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 2,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

/*==========================
Revenue Chart
============================*/

function renderRevenueChart(){
  const ctx = $id('revenueChart');
  if(!ctx) return;

  const bookings = getBookings();
  const revenueMap = {};

  bookings.forEach(b => {
    revenueMap[b.trainName] = (revenueMap[b.trainName] || 0) + b.fare;
  });

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(revenueMap),
      datasets: [{
        data: Object.values(revenueMap),
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

/*==========================
Weekly Trends Chart
============================*/

function renderWeeklyTrendsChart(){
  const ctx = $id('weeklyTrendsChart');
  if(!ctx) return;

  const weekly = getWeeklyBookings();

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: weekly.labels,
      datasets: [{
        label: 'Weekly Bookings',
        data: weekly.data,
        borderColor: 'rgba(102, 126, 234, 1)',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        fill: false,
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

/*==========================
Init
============================*/

document.addEventListener('DOMContentLoaded', () => {
  initializeData();
  loadDashboard();
  renderTrains();
  renderUsers();
  renderBookings();
  renderCoupons();
  initModals();
});
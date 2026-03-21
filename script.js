import{
  initializeData,
  getCurrentUser,
  setCurrentUser,
} from './data.js';

// Utility Functions
export function showNotification(message, type = 'success'){
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.innerHTML = `<i class="bi bi-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 3000);
}

export function formatDate(dateString){
  const date = new Date(dateString);
  if(isNaN(date)) return dateString;
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function $id(id){
  return document.getElementById(id);
}

// Dark Mode Management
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
    icon.innerHTML = isDark ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
  });
}

// Settings Modal
export function openSettings(){
  const modal = $id('settingsModal');
  if(!modal) return;

  const currentUser = getCurrentUser();
  const userSettings = $id('userSettings');

  if(userSettings){
    if(currentUser){
      userSettings.innerHTML = `
        <h3>Account Information</h3>
        <p><strong>Name: </strong> ${currentUser.name}</p>
        <p><strong>Email:</strong> ${currentUser.email}</p>
        <p><strong>Phone:</strong> ${currentUser.phone || 'Not provided'}</p>
        `;
    } else{
      userSettings.innerHTML = `
      <p>Please login to view account information</p>
      `;
    }
  }

  const logoutBtn = $id('logout');
  const loginBtn = $id('login');

  if(currentUser){
    if(logoutBtn){
      logoutBtn.classList.remove('hidden');
      logoutBtn.onclick = () => {
        setCurrentUser(null);
        showNotification('Logged out successfully');
        modal.classList.remove('active');
        setTimeout(() => window.location.href = 'index.html', 500);
      };
    }
    if(loginBtn) loginBtn.classList.add('hidden');
  } else{
    if(loginBtn){
      loginBtn.classList.remove('hidden');
      loginBtn.onclick = () => {
        window.location.href = 'auth.html';
      };
    }
    if(logoutBtn) logoutBtn.classList.add('hidden');
  }
  modal.classList.add('active');
}

// Navigation
export function updateNavigation(){
  const currentUser = getCurrentUser();
  const adminNavItem = $id('adminNavItem');
  if(adminNavItem){
    if(currentUser && currentUser.role === 'admin') adminNavItem.classList.remove('hidden');
    else adminNavItem.classList.add('hidden');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initializeData();
  initDarkMode();

  const themeToggle = document.querySelectorAll('#themeToggle');
  themeToggle.forEach(toggle => {
    toggle.addEventListener('click', toggleDarkMode);
  });

  const settingsToggle = document.querySelectorAll('#settingsToggle');
  settingsToggle.forEach(toggle => {
    toggle.addEventListener('click', openSettings);
  });

  const hamburger = $id('hamburger');
  const navMenu = $id('navMenu');
  if(hamburger && navMenu){
    hamburger.addEventListener('click', () => navMenu.classList.toggle('active'));
  }
  
  document.addEventListener('click', (e) => {
    if(e.target.classList.contains('close')){
      e.target.closest('.modal').classList.remove('active');
    }
  });

  updateNavigation();
});
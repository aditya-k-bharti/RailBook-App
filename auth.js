import { getUsers, saveUsers, setCurrentUser} from './data.js';
import { showNotification, $id } from './script.js';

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
      showNotification('Login successful!');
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
      role: 'user',
      bookings: 0,
      joined: new Date().toISOString().split('T')[0]
    };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    showNotification('Registration successful!');
    setTimeout(() => window.location.href = 'index.html', 1000);
  });
}

function setupPasswordToggle(inputId, toggleId){
  const input = $id(inputId);
  const toggle = $id(toggleId);

  if(!input || !toggle) return;

  toggle.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';

    toggle.innerHTML = isPassword ? '<i class="bi bi-eye-slash"></i><span class="hidden">.</span>' : '<i class="bi bi-eye"></i><span class="hidden">.</span>';
  });
}

setupPasswordToggle('loginPassword', 'loginPasswordToggle');

setupPasswordToggle('regPassword', 'regPasswordToggle');
setupPasswordToggle('regConfirmPassword', 'regConfirmPasswordToggle');

const forgotPasswordLink = $id('forgotPassword');
const forgotPasswordModal = $id('forgotPasswordModal');
const forgotPasswordForm = $id('forgotPasswordForm');

if(forgotPasswordLink && forgotPasswordModal){
  forgotPasswordLink.addEventListener('click', (e) => {
    e.preventDefault();
    forgotPasswordModal.classList.add('active');
  });
}

if(forgotPasswordForm){
  forgotPasswordForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = $id('resetEmail').value.trim();
    const users = getUsers();

    const userExists = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if(!userExists){
      showNotification('Email not registered', 'error');
      return;
    }

    showNotification('Password reset link sent to your email');
    forgotPasswordModal.classList.remove('active');
    forgotPasswordForm.reset();
  });
}
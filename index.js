import { getTrains } from './data.js';
import { $id } from './script.js';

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

// Populate popular routes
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
    <div class="route-card" onclick="searchRoutes('${route.from}', '${route.to}')">
      <h3>${route.from} → ${route.to}</h3>
      <p><i class="bi bi-train-front"></i> ${route.trains} trains available</p>
    </div>
  `).join('');
}

window.searchRoute = function(from, to){
  const today = new Date().toISOString().split('T')[0];
  localStorage.setItem('searchParams', JSON.stringify({ from, to, date: today }));
  window.location.href = 'search.html';
}
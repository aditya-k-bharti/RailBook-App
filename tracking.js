import { getTrains, getBookings } from './data.js';
import { $id } from './script.js';

let trackingInterval = null;

const trackingForm = $id('trackingForm');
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

  if(input.length === 10 && /^\d+$/.test(input)){
    booking = bookings.find(b => b.pnr === input);
    if(booking) train = trains.find(t => t.id === booking.trainId);
  } else{
    train = trains.find(t => t.number === input || t.id === input);
  }

  const trackingResults = $id('trackingResults');
  const noTracking = $id('noTracking');

  if(!train){
    if(trackingResults) trackingResults.classList.add('hidden');
    if(noTracking) noTracking.style.display = 'flex';
    return;
  }

  if(trackingResults) trackingResults.classList.remove('hidden');
  if(noTracking) noTracking.style.display = 'none';

  const trackTrainName = $id('trackingTrainName');
  const trackTrainNum = $id('trackTrainNum');
  const trackFromStation = $id('trackFromStation');
  const trackToStation = $id('trackToStation');

  if(trackTrainName) trackTrainName.textContent = train.name;
  if(trackTrainNum) trackTrainNum.textContent = `#${train.number}`;
  if(trackFromStation) trackFromStation.textContent = train.from;
  if(trackToStation) trackToStation.textContent = train.to;

  startLiveTracking(train);
}

function startLiveTracking(train){
  if(trackingInterval) clearInterval(trackingInterval);

  if(!train.route || train.route.length === 0){
    displayBasicTracking(train);
    return;
  }

  let currentStationIndex = Math.floor(Math.random() * train.route.length);
  let delay = Math.floor(Math.random() * 30);

  function updateTracking(){
    currentStationIndex = Math.max(0, Math.min(train.route.length - 1, currentStationIndex));

    const currentStation = train.route[currentStationIndex];
    const nextStationIndex = Math.min(train.route.length - 1, currentStationIndex + 1);
    const nextStation = train.route[nextStationIndex];

    const status = delay > 15 ? 'Delayed' : delay > 5 ? 'Running Late' : 'On Time';

    const statusBadge = $id('trainStatus');
    if(statusBadge){
      statusBadge.textContent = status;
      statusBadge.className = `status-badge ${status === 'On Time' ? 'confirmed' : status == 'Running Late' ? 'limited' : 'cancelled'}`;
    }

    const currentLocationEl = $id('currentLocation');
    if(currentLocationEl){
      currentLocationEl.textContent = currentStation ? currentStation.station : train.from;
    }

    const lastUpdatedEl = $id('lastUpdated');
    if(lastUpdatedEl){
      lastUpdatedEl.textContent = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    }

    const delayTimeEl = $id('delayTime');
    if(delayTimeEl){
      delayTimeEl.textContent = delay > 0 ? `${delay} minutes` : 'On Time';
    }

    const expectedArrivalEl = $id('expectedArrival');
    if(expectedArrivalEl){
      if(nextStation){
        const arrivalTime = nextStation.arrival !== "End" ? nextStation.arrival : nextStation.departure;
        expectedArrivalEl.textContent = arrivalTime;
      } else{
        expectedArrivalEl.textContent = train.arrival;
      }
    }

    const stationsList = $id('stationList');
    if(stationsList){
      stationsList.innerHTML = train.route.map((station, index) => {
        const statusClass = index < currentStationIndex ? 'completed' : index === currentStationIndex ? 'current' : '';
        const timeDisplay = station.arrival !== 'Start' ? station.arrival : station.departure;
        return `
          <div class="station-item ${statusClass}">
            <div class="station-name-time">
              <span>${station.station}</span>
              <span>${timeDisplay}</span>
            </div>
            <div class="station-platform">Platform ${station.platform}</div>
          </div>
        `;
      }).join('');
    }

    const liveUpdatesList = $id('liveUpdatesList');
    if(liveUpdatesList){
      const currentStationName = currentStation ? currentStation.station : train.from;
      const nextStationName = nextStation ? nextStation.station : train.to;
      const nextArrival = nextStation ? (nextStation.arrival !== 'End' ? nextStation.arrival : nextStation.departure) : train.arrival;

      const updates = [
        `Train departure from ${currentStationName}`,
        `Currently ${currentStationIndex < train.route.length - 1 ? `between ${currentStationName} and ${nextStationName}` : `at ${currentStationName}`}`,
        `Expected to reach ${nextStationName} at ${nextArrival}`,
        delay > 0 ? `Running ${delay} minutes late` : 'Running on schedule'
      ];

      liveUpdatesList.innerHTML = updates.map((update, idx) => `
        <div class="update-item" style="animation-delay : ${idx * 0.1}s">
          <div class="update-time">${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', })}</div>
          <div class="update-message">${update}</div>
        </div>
      `).join('');
    }
  }

  updateTracking();

  trackingInterval = setInterval(() => {
    if(currentStationIndex < train.route.length - 1){
      currentStationIndex++;
      delay = Math.max(0, delay - Math.floor(Math.random() * 6));
    } else{
      clearInterval(trackingInterval);
    }
    updateTracking();
  }, 30000);
}

function displayBasicTracking(train){
  const statusBadge = $id('trainStatus');
  if(statusBadge){
    statusBadge.textContent = 'On Time';
    statusBadge.className = 'status-badge confirmed';
  }

  const currentLocationEl = $id('currentLocation');
  if(currentLocationEl) currentLocationEl.textContent = 'En Route';

  const lastUpdatedEl = $id('lastUpdated');
  if(lastUpdatedEl){
    lastUpdatedEl.textContent = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  const delayTimeEl = $id('delayTime');
  if(delayTimeEl) delayTimeEl.textContent = 'On Time';

  const expectedArrivalEl = $id('expectedArrival');
  if(expectedArrivalEl) expectedArrivalEl.textContent = train.arrival;

  const stationList = $id('stationList');
  if(stationList){
    stationList.innerHTML = `
      <div class="station-item completed">
        <div class="station-name-time">
          <span>${train.from}</span>
          <span>${train.departure}</span>
        </div>
        <div class="station-platform">Departure Station</div>
      </div>
      <div class="station-item">
        <div class="station-name-time">
          <span>${train.to}</span>
          <span>${train.arrival}</span>
        </div>
        <div class="station-platform">Destination Station</div>
      </div>
    `;
  }

  const liveUpdatesList = $id('liveUpdatesList');
  if(liveUpdatesList){
    liveUpdatesList.innerHTML = `
      <div class="update-item">
        <div class="update-time">${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
        <div class="update-message">Train is running on schedule</div>
      </div>
      <div class="update-item">
        <div class="update-time">${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
        <div class="update-message">Expected arrival at ${train.to} : ${train.arrival}</div>
      </div>
    `;
  }
}

window.addEventListener('beforeunload', () => {
  if(trackingInterval) clearInterval(trackingInterval);
});
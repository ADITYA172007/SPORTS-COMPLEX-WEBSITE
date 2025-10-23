const courtData = {
  badminton: 4,
  tennis: 4,
  basketball: 18,
  volleyball: 14,
};

const groundData = {
  cricket: 22,
  football: 22,
  track: 8,
  swimming: 5,
  indoorBadminton: 2,
};

const equipmentStatus = {
  "Basketball": 3,
  "Football": 5,
  "Badminton Racket": 12,
  "Tennis Ball": 10,
  "Cricket Bat": 6,
  "Volleyball": 4,
  "Swimming Goggles": 8,
};

const caretakerPassword = "TIETsecure2025";
let isAuthenticated = false;

function handleLogin(event) {
  event.preventDefault();
  const entered = document.getElementById("login-password").value;
  const error = document.getElementById("login-error");

  if (entered === caretakerPassword) {
    isAuthenticated = true;
    document.getElementById("login-section").style.display = "none";
    document.getElementById("caretaker-dashboard").style.display = "block";
    error.textContent = "";
  } else {
    error.textContent = "Incorrect password.";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  renderCourts();
  renderGrounds();
  renderGroundStatus();
  renderEquipmentList();
  renderUpdatedPlayers();
});

function renderCourts() {
  for (let [sport, count] of Object.entries(courtData)) {
    const container = document.getElementById(sport);
    for (let i = 1; i <= count; i++) {
      const courtId = `${sport}-court-${i}`;
      const court = document.createElement("div");
      court.className = "court";
      court.id = courtId;

      const players = Math.floor(Math.random() * 3);
      const maxPlayers = 2;
      const available = Math.max(0, maxPlayers - players);

      court.innerHTML = `<strong>${sport.charAt(0).toUpperCase() + sport.slice(1)} Court ${i}</strong><br/>`;

      const dotContainer = document.createElement("div");
      dotContainer.className = "dot-container";

      for (let j = 0; j < players; j++) {
        const dot = document.createElement("span");
        dot.className = "dot occupied";
        dotContainer.appendChild(dot);
      }
      for (let j = 0; j < available; j++) {
        const dot = document.createElement("span");
        dot.className = "dot available";
        dotContainer.appendChild(dot);
      }

      court.appendChild(dotContainer);
      court.innerHTML += `<p class="player-count">${players}/${maxPlayers} players</p>`;
      container.appendChild(court);
    }
  }
}

function renderGrounds() {
  for (let [ground, maxPlayers] of Object.entries(groundData)) {
    const container = document.getElementById(ground.replace(/([A-Z])/g, "-$1").toLowerCase());
    const groundBox = document.createElement("div");
    groundBox.className = "ground";
    groundBox.id = ground;

    const players = Math.floor(Math.random() * (maxPlayers + 1));
    const available = maxPlayers - players;

    groundBox.innerHTML = `<strong>${ground.replace(/([A-Z])/g, " $1")}</strong><br/>`;

    const dotContainer = document.createElement("div");
    dotContainer.className = "dot-container";

    for (let j = 0; j < players; j++) {
      const dot = document.createElement("span");
      dot.className = "dot occupied";
      dotContainer.appendChild(dot);
    }
    for (let j = 0; j < available; j++) {
      const dot = document.createElement("span");
      dot.className = "dot available";
      dotContainer.appendChild(dot);
    }

    groundBox.appendChild(dotContainer);

    const countDisplay = document.createElement("p");
    countDisplay.className = "player-count";
    countDisplay.textContent = `${players}/${maxPlayers} players`;
    groundBox.appendChild(countDisplay);

    const savedStatus = JSON.parse(localStorage.getItem("groundStatus"))?.[ground] || "open";
    const statusTag = document.createElement("p");
    statusTag.className = "ground-status";
    statusTag.innerHTML = `<strong>Status:</strong> ${savedStatus}`;
    groundBox.appendChild(statusTag);

    container.appendChild(groundBox);
  }
}

function updateGround() {
  if (!isAuthenticated) {
    alert("Access denied. Please log in as caretaker.");
    return;
  }

  const ground = document.getElementById("ground-select").value;
  const status = document.getElementById("ground-status").value;

  const groundData = JSON.parse(localStorage.getItem("groundStatus")) || {};
  groundData[ground] = status;
  localStorage.setItem("groundStatus", JSON.stringify(groundData));

  renderGroundStatus();
}

function renderGroundStatus() {
  const groundData = JSON.parse(localStorage.getItem("groundStatus")) || {};
  for (const ground in groundData) {
    const groundDiv = document.getElementById(ground);
    if (groundDiv) {
      const oldStatus = groundDiv.querySelector(".ground-status");
      if (oldStatus) groundDiv.removeChild(oldStatus);

      const statusTag = document.createElement("p");
      statusTag.className = "ground-status";
      statusTag.innerHTML = `<strong>Status:</strong> ${groundData[ground]}`;
      groundDiv.appendChild(statusTag);
    }
  }
}

function updateEquipment() {
  if (!isAuthenticated) {
    alert("Access denied. Please log in as caretaker.");
    return;
  }

  const name = document.getElementById("equipment-name").value;
  const count = parseInt(document.getElementById("equipment-count").value);

  if (!name || isNaN(count) || count < 0) {
    alert("Please select equipment and enter a valid quantity.");
    return;
  }

  const equipmentData = JSON.parse(localStorage.getItem("equipmentList")) || [];
  const existing = equipmentData.find(item => item.name === name);
  if (existing) {
    existing.count = count;
  } else {
    equipmentData.push({ name, count });
  }

  localStorage.setItem("equipmentList", JSON.stringify(equipmentData));
  renderEquipmentList();

  document.getElementById("equipment-name").value = "";
  document.getElementById("equipment-count").value = "";
}

function renderEquipmentList() {
  const list = document.getElementById("equipment-list");
  list.innerHTML = "";

  const defaultEquipment = { ...equipmentStatus };
  const updatedEquipment = JSON.parse(localStorage.getItem("equipmentList")) || [];
  updatedEquipment.forEach(item => {
    defaultEquipment[item.name] = parseInt(item.count);
  });

  for (const [name, count] of Object.entries(defaultEquipment)) {
    const li = document.createElement("li");
    li.textContent = `${name}: ${count} available`;
    if (count <= 3) {
      li.style.backgroundColor = "#ffe5e5";
      li.style.borderLeft = "5px solid red";
    } else {
      li.style.borderLeft = "5px solid green";
    }
    list.appendChild(li);
  }
}

function updatePlayerCount() {
  if (!isAuthenticated) {
    alert("Access denied. Please log in as caretaker.");
    return;
  }

  const location = document.getElementById("player-location").value;
  const count = parseInt(document.getElementById("player-count").value);

  if (!location || isNaN(count) || count < 0) {
    alert("Please select a location and enter a valid player count.");
    return;
  }

  const playerData = JSON.parse(localStorage.getItem("playerCounts")) || {};
  playerData[location] = count;
  localStorage.setItem("playerCounts", JSON.stringify(playerData));

  renderUpdatedPlayers();
  document.getElementById("player-location").value = "";
  document.getElementById("player-count").value = "";
}

function renderUpdatedPlayers() {
  const playerData = JSON.parse(localStorage.getItem("playerCounts")) || {};

  for (const location in playerData) {
    const container = document.getElementById(location);
    if (!container) continue;

    container.querySelectorAll(".dot").forEach(dot => dot.remove());
    const countTag = container.querySelector(".player-count");
    if (countTag) countTag.remove();

    const count = playerData[location];
    const max = groundData[location] || 2;

    const dotContainer = document.createElement("div");
    dotContainer.className = "dot-container";

    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "dot occupied";
dotContainer.appendChild(dot);
    }

    for (let i = 0; i < max - count; i++) {
      const dot = document.createElement("span");
      dot.className = "dot available";
      dotContainer.appendChild(dot);
    }

    container.appendChild(dotContainer);

    const countDisplay = document.createElement("p");
    countDisplay.className = "player-count";
    countDisplay.textContent = `${count}/${max} players`;
    container.appendChild(countDisplay);
  }
}
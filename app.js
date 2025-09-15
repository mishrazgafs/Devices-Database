/* ---------- CONFIG ---------- */
/* Change this password before using */
const PASSWORD = "database123";

/* LocalStorage keys */
const LS_RECENT = "prank_recent_v1";
const LS_HOTSPOT = "prank_hotspot_v1";

/* Max recent items stored */
const MAX_RECENT = 12;

/* Path to smartphone png (place your AI-generated PNG here) */
const ICON_PATH = "images/smartphone.png";

/* ---------- DATA (50 names you provided) ---------- */
const nameList = [
"Adan Khalid","Ahmer Javed","Ali Sher","Amna Tariq","Anusha Iqbal",
"Areesha Zafar","Arsalan Mehmood","Asim Rauf","Ayesha Kamal","Basit Hanif",
"Danish Ahmed","Dawood Irfan","Eeman Fatima","Ehsan Jamil","Faraz Akhtar",
"Fariha Younus","Fatima Shahzad","Ghazanfar Ali","Haider Rizvi","Hania Rauf",
"Haris Khan","Hasnain Ali","Hiba Saeed","Huzaifa Rehman","Ifrah Fatima",
"Iqra Ahmed","Javeria Arshad","Kaif Ali","Kashan Rauf","Mahnoor Khalil",
"Maria Zulfiqar","Marium Irfan","Misha Khan","Nashit Ali","Nida Yasir",
"Noor ul Huda","Owais Khalid","Rabiya Asghar","Rehan Qureshi","Sanaullah",
"Sanober Ali","Shanza Tariq","Shiza Naveed","Sohail Anwar","Subhan Ali",
"Tahira Bibi","Talha Ijaz","Umair Zubair","Wania Khalil","Zoya Imran"
,"Abdul Rehman Khan","Abiha","Agha Muhammad Dain","Alishba Sultana",
"Alishbah Kashif Chishti","Alyaan Naveed","Anabia Rashid","Angad Raj","Asad Ali",
"Bilal Raza","Dua Malka Talpur","Duaa","Eman Bibi","Faiza",
"Hamza Aasim Chishti","Haseeb Ahmed","Ijlal Hyder","Jamal Ud Din","Junaid Hussain Minhas",
"Komal","Laiba","Laraib","Meer Muhammad","Mehtab ul haq",
"Mirza Athar Baig","Moosa Muhammad Ali","Ahsan","Asjad","Bilal Khan",
"Hammad","Javed","Muneeb Khan","Zaid","Neha Noor",
"Sadia Naveed","Salman","Shah-zaman","Shahjehan","Sibtain Raza",
"Sufiyan","Muntazir Mehdi Jafry","Samar Hussain Naqvi","Tanveer Ali","Urooj",
"Wajiha Shoukat","Waqar Ali","Yashfa Zaidi","Abdul-Nabi","Saifullah Khan",
"Usman Manzoor","Zahid Ali","Qasim","Aditya Raj","Alicia Brown","Amir Siddiqui","Ananya Sharma",
"Andrew Wilson","Arjun Patel","Benjamin Carter","Brandon Scott","Catherine Johnson",
"Christopher Miller","Daniel Anderson","David Thompson","Devika Nair","Dylan Martinez",
"Emily Davis","Ethan Taylor","Fatimah Noor","Gabriel White","Hannah Lewis",
"Ibrahim Khan","Isabella Rodriguez","Jacob Evans","James Parker","Jessica Moore",
"Joseph Clark","Karan Malhotra","Kavya Reddy","Kevin Wright","Krishna Iyer",
"Liam Walker","Lucas Harris","Maya Kapoor","Michael Young","Muhammad Saeed",
"Nathan Hall","Neha Joshi","Nikhil Verma","Oliver King","Olivia Baker",
"Priya Menon","Ravi Shankar","Ryan Mitchell","Samantha Allen","Sarah Cooper",
"Shreya Banerjee","Sophia Turner","Thomas Green","Varun Desai","William Scott"
];

const devices = nameList.map((n, i) => ({
  id: `dev-${i+1}`,
  name: `${n}'s Device`,
  meta: `Phone • ID ${1000 + i}`,
  icon: ICON_PATH
}));

/* ---------- STATE ---------- */
let currentView = "top"; // top | recent | hotspot
let recent = loadFromLS(LS_RECENT) || []; // array of device ids
let hotspot = loadFromLS(LS_HOTSPOT) || []; // array of device ids

/* ---------- HELPERS ---------- */
function saveToLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch(e){ console.warn("LS save failed", e) }
}
function loadFromLS(key) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch(e){ return null; }
}
function findDeviceById(id){
  return devices.find(d => d.id === id);
}
function addToRecent(id){
  // keep unique, most-recent-first
  recent = recent.filter(x => x !== id);
  recent.unshift(id);
  if(recent.length > MAX_RECENT) recent = recent.slice(0, MAX_RECENT);
  saveToLS(LS_RECENT, recent);
  renderRecentList();
}

/* ---------- DOM ---------- */
const landing = document.getElementById("landing");
const app = document.getElementById("app");
const passwordInput = document.getElementById("passwordInput");
const passwordBtn = document.getElementById("passwordBtn");

const deviceGrid = document.getElementById("deviceGrid");
const searchInput = document.getElementById("searchInput");

const tabButtons = document.querySelectorAll(".tab-btn");
const topView = document.getElementById("topView");
const recentView = document.getElementById("recentView");
const hotspotView = document.getElementById("hotspotView");
const recentList = document.getElementById("recentList");
const hotspotList = document.getElementById("hotspotList");
const clearRecentBtn = document.getElementById("clearRecent");

const deviceModal = document.getElementById("deviceModal");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

let monitorInterval = null;

/* ---------- BOOT ---------- */
function init(){ 
  // password handling
  passwordBtn.addEventListener("click", tryPassword);
  passwordInput.addEventListener("keydown", (e) => { if(e.key === "Enter") tryPassword(); });

  // tabs
  tabButtons.forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));

  // search
  searchInput.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    if(q === "") {
      if(currentView === "top") renderTopDevices();
      return;
    }
    renderSearchResults(q);
  });

  // allow clearing by pressing Esc
  searchInput.addEventListener("keydown", (e) => {
    if(e.key === "Escape") {
      searchInput.value = "";
      if(currentView === "top") renderTopDevices();
    }
  });

  clearRecentBtn.addEventListener("click", () => {
    if(!confirm("Clear recent list?")) return;
    recent = [];
    saveToLS(LS_RECENT, recent);
    renderRecentList();
  });

  modalClose.addEventListener("click", closeModal);
  deviceModal.addEventListener("click", (e) => {
    if(e.target === deviceModal) closeModal();
  });

  // initial renders (keep app hidden until login)
  renderTopDevices();
  renderRecentList();
  renderHotspotList();
}
init();

/* ---------- AUTH ---------- */
function tryPassword(){
  const val = passwordInput.value;
  if(val === PASSWORD){
    landing.classList.add("hidden");
    app.classList.remove("hidden");
    passwordInput.value = "";
    searchInput.value = "";
    // ensure top view is active
    switchView("top");
    renderTopDevices();
  } else {
    passwordInput.value = "";
    passwordInput.placeholder = "Wrong password — try again";
    passwordInput.focus();
  }
}

/* ---------- VIEWS ---------- */
function switchView(view){
  currentView = view;
  // tab active state
  tabButtons.forEach(b => b.classList.toggle("active", b.dataset.view === view));
  // show/hide views
  topView.classList.toggle("hidden", view !== "top");
  recentView.classList.toggle("hidden", view !== "recent");
  hotspotView.classList.toggle("hidden", view !== "hotspot");
  // re-render if necessary
  if(view === "top") renderTopDevices();
  if(view === "recent") renderRecentList();
  if(view === "hotspot") renderHotspotList();
}

/* ---------- RENDERING ---------- */
function renderTopDevices(){
  deviceGrid.innerHTML = "";
  devices.forEach(dev => {
    const tile = createDeviceTile(dev);
    deviceGrid.appendChild(tile);
  });
}

function createDeviceTile(dev){
  const el = document.createElement("div");
  el.className = "device-tile";
  el.dataset.id = dev.id;

  const img = document.createElement("img");
  img.src = dev.icon;
  img.alt = "phone icon";
  img.className = "icon";
  img.onerror = () => { img.style.display = "none"; };

  const info = document.createElement("div");
  info.className = "device-info";

  const name = document.createElement("div");
  name.className = "device-name";
  name.textContent = dev.name;

  const meta = document.createElement("div");
  meta.className = "device-meta";
  meta.textContent = dev.meta;

  const right = document.createElement("div");
  right.style.marginLeft = "auto";
  if(hotspot.includes(dev.id)){
    const b = document.createElement("span");
    b.className = "badge";
    b.textContent = "Hotspot";
    right.appendChild(b);
  }

  info.appendChild(name);
  info.appendChild(meta);

  el.appendChild(img);
  el.appendChild(info);
  el.appendChild(right);

  // click opens modal
  el.addEventListener("click", () => {
    onDeviceClick(dev.id);
  });

  return el;
}

/* SEARCH */
function renderSearchResults(q){
  const matches = devices.filter(d => d.name.toLowerCase().includes(q));
  deviceGrid.innerHTML = "";
  if(matches.length === 0){
    deviceGrid.innerHTML = `<div style="color:var(--muted); padding:20px">No devices found for “${escapeHtml(q)}”</div>`;
    return;
  }
  matches.forEach(d => deviceGrid.appendChild(createDeviceTile(d)));
}

/* RECENT LIST */
function renderRecentList(){
  recentList.innerHTML = "";
  if(recent.length === 0){
    recentList.innerHTML = `<li style="color:var(--muted)">No recent devices yet. Click a device to add it here.</li>`;
    return;
  }
  recent.forEach(id => {
    const dev = findDeviceById(id);
    if(!dev) return;
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.alignItems = "center";
    li.style.gap = "12px";

    const img = document.createElement("img");
    img.src = dev.icon; img.className = "icon"; img.style.width='34px';
    img.onerror = () => { img.style.display = "none"; };

    const nameWrap = document.createElement("div");
    nameWrap.style.flex="1";
    nameWrap.innerHTML = `<div style="font-weight:700">${dev.name}</div><div style="font-size:12px;color:var(--muted)">${dev.meta}</div>`;

    const rm = document.createElement("button");
    rm.className = "small secondary";
    rm.textContent = "Remove";
    rm.addEventListener("click", (e) => {
      e.stopPropagation();
      recent = recent.filter(x => x !== id);
      saveToLS(LS_RECENT, recent);
      renderRecentList();
    });

    li.appendChild(img);
    li.appendChild(nameWrap);
    li.appendChild(rm);

    li.addEventListener("click", () => onDeviceClick(id));
    recentList.appendChild(li);
  });
}

/* HOTSPOT LIST */
function renderHotspotList(){
  hotspotList.innerHTML = "";
  if(hotspot.length === 0){
    hotspotList.innerHTML = `<li style="color:var(--muted)">No hotspot devices. Add devices from a device's modal.</li>`;
    return;
  }
  hotspot.forEach(id => {
    const dev = findDeviceById(id);
    if(!dev) return;
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.alignItems = "center";
    li.style.gap = "12px";

    const img = document.createElement("img");
    img.src = dev.icon; img.className = "icon"; img.style.width='34px';
    img.onerror = () => { img.style.display = "none"; };

    const nameWrap = document.createElement("div");
    nameWrap.style.flex="1";
    nameWrap.innerHTML = `<div style="font-weight:700">${dev.name}</div><div style="font-size:12px;color:var(--muted)">${dev.meta}</div>`;

    const rm = document.createElement("button");
    rm.className = "small secondary";
    rm.textContent = "Remove";
    rm.addEventListener("click", (e) => {
      e.stopPropagation();
      hotspot = hotspot.filter(x => x !== id);
      saveToLS(LS_HOTSPOT, hotspot);
      renderHotspotList();
      renderTopDevices(); // update badges
    });

    li.appendChild(img);
    li.appendChild(nameWrap);
    li.appendChild(rm);

    li.addEventListener("click", () => onDeviceClick(id));
    hotspotList.appendChild(li);
  });
}

/* ---------- INTERACTIONS ---------- */
function onDeviceClick(id){
  const dev = findDeviceById(id);
  if(!dev) return;
  addToRecent(id);
  openDeviceModal(dev);
}

/* modal content and actions */
function openDeviceModal(dev){
  deviceModal.classList.remove("hidden");
  deviceModal.setAttribute("aria-hidden", "false");
  modalContent.innerHTML = "";

  const left = document.createElement("div");
  left.style.display = "flex";
  left.style.gap = "12px";
  left.style.alignItems = "center";

  const img = document.createElement("img");
  img.src = dev.icon; img.className = "icon"; img.style.width='48px'; img.style.height='48px';
  img.onerror = () => { img.style.display = "none"; };
  left.appendChild(img);

  const txt = document.createElement("div");
  txt.innerHTML = `<div style="font-weight:800;font-size:18px">${dev.name}</div><div style="color:var(--muted);margin-top:6px">${dev.meta}</div>`;

  left.appendChild(txt);

  const controls = document.createElement("div");
  controls.style.marginTop = "14px";
  controls.style.display = "flex";
  controls.style.gap = "10px";

  const cloneBtn = document.createElement("button");
  cloneBtn.className = "small";
  cloneBtn.textContent = "Clone Device";
  cloneBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    cloneDevice(dev.id);
    showToast(`Cloned ${dev.name}`);
  });

  const monitorBtn = document.createElement("button");
  monitorBtn.className = "small";
  monitorBtn.textContent = "Monitor Device";
  monitorBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    showMonitorPanel(dev);
  });

  const hotspotBtn = document.createElement("button");
  hotspotBtn.className = "small";
  function refreshHotspotBtn(){
    if(hotspot.includes(dev.id)){
      hotspotBtn.textContent = "Remove from Hotspot";
    } else {
      hotspotBtn.textContent = "Add to Hotspot";
    }
  }
  refreshHotspotBtn();
  hotspotBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if(hotspot.includes(dev.id)){
      hotspot = hotspot.filter(x => x !== dev.id);
    } else {
      hotspot = [dev.id, ...hotspot.filter(x=>x!==dev.id)];
    }
    saveToLS(LS_HOTSPOT, hotspot);
    renderHotspotList();
    renderTopDevices();
    refreshHotspotBtn();
  });

  controls.appendChild(cloneBtn);
  controls.appendChild(monitorBtn);
  controls.appendChild(hotspotBtn);

  const wrapper = document.createElement("div");
  wrapper.appendChild(left);
  wrapper.appendChild(controls);

  // Append to modal content
  modalContent.appendChild(wrapper);

  // Removed disclaimer text here
}

function closeModal(){
  deviceModal.classList.add("hidden");
  deviceModal.setAttribute("aria-hidden", "true");
  stopMonitor();
}

/* CLONE */
function cloneDevice(id){
  const original = findDeviceById(id);
  if(!original) return;
  const idx = devices.length + 1;
  const newDev = {
    id: `dev-${idx}-${Date.now()}`,
    name: original.name + " (clone)",
    meta: original.meta + " • clone",
    icon: original.icon
  };
  devices.push(newDev);
  renderTopDevices();
  addToRecent(newDev.id);
}

/* MONITOR (fake logs) */
function showMonitorPanel(dev){
  modalContent.innerHTML = "";
  const title = document.createElement("div");
  title.style.display="flex";
  title.style.justifyContent="space-between";
  title.innerHTML = `<div style="font-weight:800">${dev.name} — Monitor</div><div style="color:var(--muted)">Simulated</div>`;

  const logBox = document.createElement("div");
  logBox.style.maxHeight = "300px";
  logBox.style.overflow = "auto";
  logBox.style.marginTop = "10px";
  logBox.style.padding = "12px";
  logBox.style.background = "rgba(0,0,0,0.2)";
  logBox.style.borderRadius = "8px";
  logBox.style.fontFamily = "monospace";
  logBox.style.fontSize = "13px";

  const lines = [
    `${now()} - Connected to network: FAKE_NET_01`,
    `${now()} - IP assigned: 192.168.${rand(1,254)}.${rand(2,250)}`,
    `${now()} - Apps running: 12 processes`,
    `${now()} - Battery: ${rand(20,98)}% • Signal: ${["4G","5G","LTE","Wi-Fi"][rand(0,3)]}`,
  ];
  lines.forEach(l => appendLog(logBox, l));

  const controls = document.createElement("div");
  controls.style.display="flex";
  controls.style.gap="8px";
  controls.style.marginTop="12px";

  const liveBtn = document.createElement("button");
  liveBtn.className = "small";
  liveBtn.textContent = "Start Live Feed";

  liveBtn.addEventListener("click", () => {
    if(!monitorInterval){
      monitorInterval = setInterval(() => {
        appendLog(logBox, `${now()} - ${fakeEvent()}`);
        logBox.scrollTop = logBox.scrollHeight;
      }, 900);
      liveBtn.textContent = "Stop Live Feed";
    } else {
      clearInterval(monitorInterval);
      monitorInterval = null;
      liveBtn.textContent = "Start Live Feed";
    }
  });

  const closeBtn = document.createElement("button");
  closeBtn.className = "small secondary";
  closeBtn.textContent = "Close Monitor";
  closeBtn.addEventListener("click", closeModal);

  controls.appendChild(liveBtn);
  controls.appendChild(closeBtn);

  modalContent.appendChild(title);
  modalContent.appendChild(logBox);
  modalContent.appendChild(controls);
}

function appendLog(box, text){
  const el = document.createElement("div");
  el.textContent = text;
  box.appendChild(el);
}

/* STOP MONITOR */
function stopMonitor(){
  if(monitorInterval){
    clearInterval(monitorInterval);
    monitorInterval = null;
  }
}

/* ---------- UTIL ---------- */
function now(){
  const d = new Date();
  return d.toLocaleTimeString();
}
function rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function fakeEvent(){
  const events = [
    "Checking nearby devices",
    "Ping: 24ms",
    "Sync: photos uploaded",
    "Background job: cache cleared",
    "App: Music (playing)",
    "Connection: stable",
    "Alert: Unusual activity (simulated)",
    "Location update: City center"
  ];
  return events[rand(0, events.length - 1)];
}
function escapeHtml(s){ return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* Toast helper */
function showToast(msg, time = 1600){
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.position = "fixed";
  t.style.bottom = "80px";
  t.style.left = "50%";
  t.style.transform = "translateX(-50%)";
  t.style.padding = "10px 14px";
  t.style.background = "rgba(0,0,0,0.6)";
  t.style.border = "1px solid rgba(255,255,255,0.04)";
  t.style.borderRadius = "8px";
  t.style.zIndex = 120;
  document.body.appendChild(t);
  setTimeout(()=> t.style.opacity = "0.0", time - 300);
  setTimeout(()=> t.remove(), time);
}

/* ---------- INITIAL RENDERS ---------- */
renderTopDevices();
renderRecentList();
renderHotspotList();

// ========= LOGIN + BASIC HELPERS ============================
function showLogin() {
  const modal = document.getElementById("loginModal");
  if (modal) modal.style.display = "block";
}

function closeLogin() {
  const modal = document.getElementById("loginModal");
  if (modal) modal.style.display = "none";
}

window.addEventListener("click", (e) => {
  const modal = document.getElementById("loginModal");
  if (modal && e.target === modal) modal.style.display = "none";
});

// role tabs (home page)
const roleTabs = document.querySelectorAll(".role-tab");
if (roleTabs.length) {
  roleTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      roleTabs.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const roleInput = document.getElementById("role");
      if (roleInput) roleInput.value = btn.dataset.role;
    });
  });
}

function getUsers() {
  const data = localStorage.getItem("agriUsers");
  return data ? JSON.parse(data) : [];
}
function setUsers(users) {
  localStorage.setItem("agriUsers", JSON.stringify(users));
}

// ---------- GLOBAL DATA: products + orders + notifications --
function getGlobalData() {
  const raw = localStorage.getItem("agriGlobal");
  if (raw) return JSON.parse(raw);
  const initial = { products: [], orders: [], notifications: [] };
  localStorage.setItem("agriGlobal", JSON.stringify(initial));
  return initial;
}
function setGlobalData(data) {
  localStorage.setItem("agriGlobal", JSON.stringify(data));
}

function pushNotification(targetUser, message) {
  const data = getGlobalData();
  const id = Date.now();
  data.notifications.push({
    id,
    targetUser, // username of receiver
    message,
    read: false,
    createdAt: new Date().toISOString()
  });
  setGlobalData(data);
}

function getUserNotifications(username) {
  const data = getGlobalData();
  return data.notifications.filter((n) => n.targetUser === username);
}
function markNotificationRead(id) {
  const data = getGlobalData();
  const n = data.notifications.find((x) => x.id === id);
  if (n) n.read = true;
  setGlobalData(data);
}

// ---------- LOGIN / AUTH ------------------------------------
function login() {
  const roleEl = document.getElementById("role");
  if (!roleEl) return;
  const role = roleEl.value;
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const msg = document.getElementById("message");

  if (!username || !password) {
    msg.textContent = "Please enter username and password.";
    msg.style.color = "red";
    return;
  }

  const users = getUsers();
  let user;

  if (role === "admin") {
    if (username === "admin" && password === "admin123") {
      user = { username: "Admin", role: "admin" };
    } else {
      msg.textContent = "Invalid admin credentials (try admin / admin123).";
      msg.style.color = "red";
      return;
    }
  } else {
    user = users.find(
      (u) => u.username === username && u.password === password && u.role === role
    );
    if (!user) {
      msg.textContent = "No account found. Please sign up first.";
      msg.style.color = "red";
      return;
    }
  }

  msg.style.color = "green";
  msg.textContent = `Welcome ${username}! Redirecting...`;

  localStorage.setItem("agriCurrentUser", JSON.stringify(user));

  setTimeout(() => {
    if (role === "farmer") {
      window.location.href = "farmer.html";
    } else if (role === "buyer") {
      window.location.href = "buyer.html";
    } else {
      window.location.href = "admin.html";
    }
  }, 800);
}

function requireLogin(expectedRoles) {
  const raw = localStorage.getItem("agriCurrentUser");
  if (!raw) {
    alert("Please login first.");
    window.location.href = "index.html";
    return null;
  }
  const user = JSON.parse(raw);
  if (!expectedRoles.includes(user.role)) {
    alert("You are not authorized for this page.");
    window.location.href = "index.html";
    return null;
  }
  return user;
}
function logout() {
  localStorage.removeItem("agriCurrentUser");
  window.location.href = "index.html";
}

// ---------- FARMER PRODUCT HELPERS (GLOBAL) ----------------
function getAllProducts() {
  return getGlobalData().products;
}
function saveAllProducts(products) {
  const data = getGlobalData();
  data.products = products;
  setGlobalData(data);
}

// get products only for current farmer
function getFarmerProducts(username) {
  return getAllProducts().filter((p) => p.farmer === username);
}

// ---------- BUYER ORDER HELPERS (GLOBAL) -------------------
function getAllOrders() {
  return getGlobalData().orders;
}
function saveAllOrders(orders) {
  const data = getGlobalData();
  data.orders = orders;
  setGlobalData(data);
}

function getBuyerOrders(username) {
  return getAllOrders().filter((o) => o.buyer === username);
}
function getFarmerOrders(username) {
  return getAllOrders().filter((o) => o.farmer === username);
}

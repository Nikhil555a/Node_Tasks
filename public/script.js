

// Base helper
async function postJSON(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res;
}

// --------------- Register form handler ----------------
document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = Object.fromEntries(fd.entries());

  // nest address fields
  const userData = {
    firstName: data.firstName,
    lastName: data.lastName,
    mobile: data.mobile,
    email: data.email,
    loginId: data.loginId,
    password: data.password,
    address: {
      street: data.street,
      city: data.city,
      state: data.state,
      country: data.country
    }
  };

  const res = await postJSON("/api/users/register", userData);
  const result = await res.json();

  if (res.ok) {
    alert("Registered successfully");
    localStorage.setItem("user", JSON.stringify(result.user));
    window.location.href = "users.html";
  } else {
    alert(result.message || "Register failed");
  }
});


// --------------- Login form handler ----------------
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = Object.fromEntries(fd.entries());

  const res = await postJSON("/api/users/login", data);
  const result = await res.json();

  if (res.ok) {
    localStorage.setItem("user", JSON.stringify(result.user));
    window.location.href = "users.html";
  } else {
    alert(result.message || "Login failed");
  }
});


// --------------- users.html logic (socket) ----------------
if (window.location.pathname.includes("users.html")) {
  const socket = io();

  // retrieve logged-in user from localStorage (set at register/login)
  const me = JSON.parse(localStorage.getItem("user"));
  if (!me) {
    alert("You must login/register first.");
    window.location.href = "login.html";
  } else {
   document.getElementById("meInfo").innerHTML = `
  <div class="me">
    You: <b>${me.firstName} ${me.lastName}</b> 
    (<small>${me.email}</small>, <small>${me.loginId}</small>)
  </div>`;
  }

  // when socket connects -> emit joinRoom with {name, email}
  socket.on("connect", () => {
    console.log("Connected socket id:", socket.id);
    if (me && me.email) {
      socket.emit("joinRoom", { name: `${me.firstName} ${me.lastName}`, email: me.email });
    }
  });

  // receive roomUsers list from server
  socket.on("roomUsers", (users) => {
    const ul = document.getElementById("userList");
    ul.innerHTML = "";
    users.forEach(u => {
      const li = document.createElement("li");

      // left side info
      const left = document.createElement("div");
      left.innerHTML = `
        <div><b class="info clickable">${u.name}</b></div>
        <div><small class="info clickable">${u.email}</small></div>
      `;

      // right side info (socketId + status)
      const right = document.createElement("div");
      right.innerHTML = `
        <code class="info clickable">${u.socketId}</code>
        <span class="${u.status === "online" ? "online" : "offline"}"> ${u.status}</span>
      `;

      // add popup click listeners
      left.querySelectorAll(".info").forEach(el => {
        el.style.cursor = "pointer";
        el.addEventListener("click", () => fetchAndShowUser(u.email));
      });
      right.querySelector(".info").addEventListener("click", () => fetchAndShowUser(u.email));

      li.appendChild(left);
      li.appendChild(right);
      ul.appendChild(li);
    });
  });

  // popup handling
  function showPopup(html) {
    const popup = document.getElementById("popup");
    document.getElementById("userDetails").innerHTML = html;
    popup.style.display = "flex";
  }
  document.getElementById("closePopup")?.addEventListener("click", () => {
    document.getElementById("popup").style.display = "none";
  });

  // fetch user details using existing API and show
  async function fetchAndShowUser(email) {
    try {
      const res = await fetch(`/api/users/get-user/${encodeURIComponent(email)}`);
      if (!res.ok) {
        const j = await res.json().catch(()=>({ message: "Error" }));
        return alert(j.message || "Could not fetch user");
      }
      const user = await res.json();
      const html = `
        <p><b>Name:</b> ${user.firstName} ${user.lastName}</p>
        <p><b>Mobile:</b> ${user.mobile}</p>
        <p><b>Email:</b> ${user.email}</p>
        <p><b>LoginId:</b> ${user.loginId}</p>
        <p><b>Password:</b> ${user.password}</p>
        <p><b>Address:</b> ${user.address.street}, ${user.address.city}, ${user.address.state}, ${user.address.country}</p>
        <p><b>CreatedAt:</b> ${new Date(user.createdAt).toLocaleString()}</p>
      `;
      showPopup(html);
    } catch (err) {
      console.error("fetch user err", err);
      alert("Error fetching user");
    }
  }
}

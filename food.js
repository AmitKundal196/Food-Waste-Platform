console.log("Food JS Loaded");

/* ================= ADD FOOD ================= */

const foodForm = document.getElementById("foodForm");

if (foodForm) {
  foodForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      alert("Please login first");
      window.location.href = "login.html";
      return;
    }

    const title = foodForm.querySelector("input[placeholder='Food Title']").value;
    const quantity = foodForm.querySelector("input[placeholder='Quantity']").value;
    const location = foodForm.querySelector("input[placeholder='Location']").value;
    const contact = foodForm.querySelector("input[placeholder='Contact']").value;
    const image = document.getElementById("image").files[0];

    const formData = new FormData();
    formData.append("title", title);
    formData.append("quantity", quantity);
    formData.append("location", location);
    formData.append("contact", contact);
    formData.append("userId", user._id);

    if (image) {
      formData.append("image", image);
    }

    fetch("http://localhost:5000/add-food", {
      method: "POST",
      body: formData
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message || "Food added");
      window.location.href = "dashboard.html";
    })
    .catch(err => console.log(err));
  });
}

/* ================= LOAD ALL FOOD ================= */

function loadAllFood() {
  const foodContainer = document.getElementById("foodContainer");
  if (!foodContainer) return;

  fetch("http://localhost:5000/foods")
    .then(res => res.json())
    .then(data => {

      if (data.length === 0) {
        foodContainer.innerHTML = "<p>No food available</p>";
        return;
      }

      foodContainer.innerHTML = "";

      data.forEach(food => {
        const div = document.createElement("div");
        div.className = "card";

        const imageUrl = food.image
          ? `http://localhost:5000/uploads/${food.image}`
          : "https://via.placeholder.com/300";

        div.innerHTML = `
          <div class="badge">${food.status || "Available"}</div>
          <img src="${imageUrl}">
          <div class="card-content">
            <h3>${food.title}</h3>
            <p>🍽 ${food.quantity}</p>
            <p>📍 ${food.location}</p>
            <p>📞 ${food.contact}</p>
            <button onclick="requestFood('${food._id}')">
              ${food.status === "Requested" ? "Requested" : "Request Food"}
            </button>
          </div>
        `;

        foodContainer.appendChild(div);
      });
    });
}

loadAllFood();

/* ================= REQUEST FOOD ================= */

function requestFood(id) {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    alert("Login first");
    return;
  }

  fetch(`http://localhost:5000/request-food/${id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ userId: user._id })
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    loadAllFood();
  })
  .catch(err => console.log(err));
}

/* ================= DELETE ================= */

function deleteFood(id) {
  if (!confirm("Delete this food?")) return;

  fetch(`http://localhost:5000/delete-food/${id}`, {
    method: "DELETE"
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    location.reload();
  });
}

/* ================= COMPLETE ================= */

function completeFood(id) {
  fetch(`http://localhost:5000/complete-food/${id}`, {
    method: "POST"
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    location.reload();
  });
}

/* ================= FILTER ================= */

function filterFood() {
  const search = document.getElementById("searchLocation").value.toLowerCase();
  const foodContainer = document.getElementById("foodContainer");

  fetch("http://localhost:5000/foods")
    .then(res => res.json())
    .then(data => {

      const filtered = data.filter(food =>
        food.location.toLowerCase().includes(search)
      );

      foodContainer.innerHTML = "";

      filtered.forEach(food => {
        const div = document.createElement("div");
        div.className = "card";

        const imageUrl = food.image
          ? `http://localhost:5000/uploads/${food.image}`
          : "https://via.placeholder.com/300";

        div.innerHTML = `
          <div class="badge">${food.status || "Available"}</div>
          <img src="${imageUrl}">
          <div class="card-content">
            <h3>${food.title}</h3>
            <p>📍 ${food.location}</p>
            <button onclick="requestFood('${food._id}')">Request</button>
          </div>
        `;

        foodContainer.appendChild(div);
      });
    });
}
function acceptFood(id) {
  fetch(`http://localhost:5000/accept-food/${id}`, {
    method: "POST"
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    location.reload();
  });
}

function rejectFood(id) {
  fetch(`http://localhost:5000/reject-food/${id}`, {
    method: "POST"
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    location.reload();
  });
}
function showNotification(message) {
  const div = document.createElement("div");
  div.innerText = message;

  div.style.position = "fixed";
  div.style.top = "20px";
  div.style.right = "20px";
  div.style.background = "#2ecc71";
  div.style.color = "white";
  div.style.padding = "10px 20px";
  div.style.borderRadius = "10px";
  div.style.boxShadow = "0 5px 15px rgba(0,0,0,0.2)";

  document.body.appendChild(div);

  setTimeout(() => div.remove(), 3000);
}
showNotification(data.message);
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.innerText = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}
showToast("Request sent successfully 🚀");
function acceptFood(id) {
  const user = JSON.parse(localStorage.getItem("user"));

  fetch(`http://localhost:5000/accept-food/${id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ userId: user._id })
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    location.reload();
  });
}
console.log("JS Loaded");

/* LOGIN */
const loginForm = document.getElementById("loginForm");

if (loginForm) {
loginForm.addEventListener("submit", function (e) {
e.preventDefault();
console.log("Login form submitted");

const email = loginForm.querySelector("input[type='email']").value;
const password = loginForm.querySelector("input[type='password']").value;

fetch("http://localhost:5000/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ email, password })
})
.then(res => res.json())
.then(data => {
  alert(data.message);

  if (data.user) {
    localStorage.setItem("user", JSON.stringify(data.user));
    window.location.href = "index.html";
  }
})
.catch(err => console.log(err));


});
}

/* SIGNUP */
const signupForm = document.getElementById("signupForm");

if (signupForm) {
signupForm.addEventListener("submit", function (e) {
e.preventDefault();
console.log("Signup form submitted");

const name = signupForm.querySelector("input[type='text']").value;
const email = signupForm.querySelector("input[type='email']").value;
const password = signupForm.querySelector("input[type='password']").value;
const role = signupForm.querySelector("select").value;

fetch("http://localhost:5000/signup", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ name, email, password, role })
})
.then(res => res.json())
.then(data => {
  alert(data.message);
  window.location.href = "login.html";
})
.catch(err => console.log(err));


});
}

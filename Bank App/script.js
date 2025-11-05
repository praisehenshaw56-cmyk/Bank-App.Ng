function handleLogin(event) {
  event.preventDefault();

  const phone = document.getElementById("phone").value.trim();
  const pin = document.getElementById("pin").value.trim();
  

  if (phone === "" || pin === "") {
    alert("Please fill in all fields.");
    return false;
  }

  // Retrieve users list from localStorage
  const users = JSON.parse(localStorage.getItem("bank_users") || "[]");

  // Find user with matching phone and pin
  const user = users.find(u => u.phone === phone && u.pin === pin);

  if (user) {
    // Save active session
    localStorage.setItem("bank_user", JSON.stringify(user));

    alert(`Login Successful, ${user.name || "User"}!`);
    window.location.href = "dashboard.html";
  } else {
    alert("Invalid phone number or pin. Please try again or sign up.");
  }
}

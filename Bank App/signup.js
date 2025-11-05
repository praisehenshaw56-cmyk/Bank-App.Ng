// Initialize EmailJS
(function() {
  emailjs.init("qZMmoaOGI9EMSb8wK"); // Your public key
})();

function handleSignup(event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const pin = document.getElementById("pin").value.trim();
  const form = document.getElementById("signupForm");

  if (!name || !phone || !email || !pin) {
    alert("Please fill in all fields.");
    return;
  }

  if (pin.length !== 6) {
    alert("PIN must be exactly 6 digits.");
    return;
  }

  const users = JSON.parse(localStorage.getItem("bank_users") || "[]");
  const existingUser = users.find(u => u.phone === phone);

  if (existingUser) {
    alert("This phone number is already registered. Please login instead.");
    window.location.href = "login.html";
    return;
  }

  // Generate OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const newUser = {
    name,
    phone,
    email,
    pin,
    balance: 0,
    verified: false,
    createdAt: new Date().toISOString()
  };

  // Save user and OTP
  users.push(newUser);
  localStorage.setItem("bank_users", JSON.stringify(users));
  localStorage.setItem("bank_user_pending", JSON.stringify(newUser));
  localStorage.setItem("bank_otp", otp);

  // Send OTP email
  const params = {
    to_email: email,
    to_name: name,
    otp_code: otp
  };

  emailjs.send("service_ed8yilj", "template_user", params)
    .then(() => {
      alert(`Signup successful! An OTP has been sent to ${email}.`);
      form.reset();
      window.location.href = "verificationOTP.html";
    })
    .catch((error) => {
      console.error("EmailJS error:", error);
      alert("Failed to send OTP. Please check your internet connection and try again.");
    });
}

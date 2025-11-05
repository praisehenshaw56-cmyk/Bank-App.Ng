document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("otpForm");
  const otpInput = document.getElementById("otpInput");
  const resendBtn = document.getElementById("resendBtn");
  const timerDisplay = document.getElementById("timer");

  let countdown = 60;
  let interval;

  // Timer logic
  function startTimer() {
    clearInterval(interval);
    countdown = 60;
    timerDisplay.textContent = `(1:00)`;
    interval = setInterval(() => {
      countdown--;
      const min = Math.floor(countdown / 60);
      const sec = countdown % 60;
      timerDisplay.textContent = `(${min}:${sec.toString().padStart(2, "0")})`;
      if (countdown <= 0) clearInterval(interval);
    }, 1000); 
  }

  startTimer();

  // Verify OTP
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const enteredOtp = otpInput.value.trim();
    const storedOtp = localStorage.getItem("bank_otp");
    const pendingUser = JSON.parse(localStorage.getItem("bank_user_pending") || "null");

    if (!storedOtp || !pendingUser) {
      alert("No OTP found. Please sign up again.");
      window.location.href = "signup.html";
      return;
    }

    if (enteredOtp === storedOtp) {
      alert("OTP verified successfully!");
      pendingUser.verified = true;

      // Save as active user
      localStorage.setItem("bank_user", JSON.stringify(pendingUser));

      // Cleanup
      localStorage.removeItem("bank_user_pending");
      localStorage.removeItem("bank_otp");

      window.location.href = "identityverify.html";
    } else {
      alert("Invalid OTP. Please check your email and try again.");
    }

    otpInput.value = "";
  });

  // Resend OTP
  resendBtn.addEventListener("click", (e) => {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("bank_user_pending") || "null");
    if (!user) {
      alert("User not found. Please sign up again.");
      window.location.href = "signup.html";
      return;
    }

    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    localStorage.setItem("bank_otp", newOtp);

    emailjs.send("service_ed8yilj", "template_user", {
      to_email: user.email,
      to_name: user.name,
      otp_code: newOtp,
    })
    .then(() => {
      alert("A new OTP has been sent to your email.");
      startTimer();
    })
    .catch(() => alert("Failed to resend OTP."));
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("idForm");
  const idInput = document.getElementById("idNumber");
  const status = document.getElementById("status");

  const user = JSON.parse(localStorage.getItem("bank_user") || "null");
  if (!user) {
    alert("No user session found. Please sign up again.");
    window.location.href = "signup.html";
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const idType = document.querySelector('input[name="idType"]:checked').value;
    const idValue = idInput.value.trim();

    // Local format validation
    if (idType === "BVN" && idValue.length !== 11) {
      alert("BVN must be 11 digits.");
      return;
    }
    if (idType === "NIN" && idValue.length !== 12) {
      alert("NIN must be 12 digits.");
      return;
    }

    status.textContent = "Verifying...";
    status.style.color = "black";

    try {
      const resp = await fetch("http://localhost:3000/api/verify-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idType,
          idNumber: idValue,
          firstName: user.name || "",
          lastName: "",
          dob: ""
        })
      });

      const result = await resp.json();

      if (resp.ok && result.success) {
        // Example: Dojah returns user data in result.data.data (check actual response)
        // Save verification details to local user object
        user.idType = idType;
        user.idNumber = idValue;
        user.idVerified = true;
        user.verificationProvider = "dojah";
        user.verificationResponse = result.data || {};

        localStorage.setItem("bank_user", JSON.stringify(user));

        // Also update saved users list (bank_users)
        const users = JSON.parse(localStorage.getItem("bank_users") || "[]");
        const idx = users.findIndex(u => u.phone === user.phone);
        if (idx !== -1) {
          users[idx] = user;
          localStorage.setItem("bank_users", JSON.stringify(users));
        }

        status.textContent = `${idType} verified successfully. Redirecting...`;
        status.style.color = "green";

        setTimeout(() => window.location.href = "dashboard.html", 1200);
      } else {
        // Show server/provider message
        const msg = result?.data?.message || result?.message || "Verification failed";
        status.textContent = `Verification failed: ${msg}`;
        status.style.color = "red";
      }
    } catch (err) {
      console.error("verify error", err);
      status.textContent = "Server error. Try again later.";
      status.style.color = "red";
    }
  });
});

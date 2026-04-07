const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });
}

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    if (navLinks) navLinks.classList.remove("show");
  });
});

/* Slider */
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
let currentSlide = 0;

function showSlide(index) {
  if (!slides.length) return;
  slides.forEach((slide, i) => slide.classList.toggle("active", i === index));
  dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
}

function nextSlide() {
  if (!slides.length) return;
  currentSlide = (currentSlide + 1) % slides.length;
  showSlide(currentSlide);
}

if (slides.length) {
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      currentSlide = index;
      showSlide(currentSlide);
    });
  });
  setInterval(nextSlide, 3500);
}

/* Modal */
const bookingModal = document.getElementById("bookingModal");
const bookingItemName = document.getElementById("bookingItemName");
const bookingItemType = document.getElementById("bookingItemType");
const bookingItemPrice = document.getElementById("bookingItemPrice");
const bookingItemDate = document.getElementById("bookingItemDate");
const bookingForm = document.getElementById("bookingModalForm");
const successNote = document.getElementById("successNote");

function openBookingModal(type, name, price, extra = {}) {
  if (!bookingModal) return;

  bookingItemType.value = type;
  bookingItemName.value = name || "";
  bookingItemPrice.value = price || "";
  bookingItemDate.value = extra.travelDate || "";

  if (successNote) successNote.textContent = "";
  bookingModal.classList.add("show");
}

function closeBookingModal() {
  if (!bookingModal) return;
  bookingModal.classList.remove("show");
  if (bookingForm) bookingForm.reset();
  if (successNote) successNote.textContent = "";
}

window.closeBookingModal = closeBookingModal;

function bookService(name, price) {
  openBookingModal("Service", name, price);
}

function bookPackage(name, price) {
  openBookingModal("Package", name, price);
}

window.bookService = bookService;
window.bookPackage = bookPackage;

function parsePrice(priceText) {
  if (!priceText) return 0;
  return Number(String(priceText).replace(/[^\d.]/g, "")) || 0;
}

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
}

function handleMainBooking() {
  const destination = document.getElementById("destination");
  const checkin = document.getElementById("checkin");
  const checkout = document.getElementById("checkout");
  const guests = document.getElementById("guests");

  if (!destination || !checkin || !checkout || !guests) return;

  if (!checkin.value || !checkout.value || !guests.value) {
    alert("Please fill all booking details.");
    return;
  }

  const guestCount = Number(guests.value || 1);
  const basePrices = {
    "Goa": 18000, "Manali": 16000, "Shimla": 15000, "Kashmir": 22000,
    "Ooty": 14000, "Munnar": 14500, "Kerala": 21000, "Hyderabad": 12000,
    "Bangalore": 12500, "Chennai": 13000, "Mumbai": 17500, "Delhi": 15000,
    "Jaipur": 15500, "Agra": 14000, "Varanasi": 13500, "Darjeeling": 17000,
    "Andaman": 28000, "Lakshadweep": 30000, "Paris": 45000, "London": 52000,
    "Dubai": 50000, "Bali": 38000, "Maldives": 60000, "Singapore": 42000,
    "Thailand": 30000, "Switzerland": 65000, "Italy": 54000, "New York": 70000,
    "Los Angeles": 68000, "Tokyo": 62000, "Seoul": 47000, "Malaysia": 35000,
    "Indonesia": 34000, "Vietnam": 33000, "Turkey": 39000, "Greece": 44000,
    "Australia": 75000, "Canada": 72000, "Germany": 56000, "Spain": 50000
  };

  const totalPrice = (basePrices[destination.value] || 20000) * guestCount;
  openBookingModal("Destination Booking", destination.value, formatPrice(totalPrice), {
    travelDate: checkin.value
  });
}

window.handleMainBooking = handleMainBooking;

if (bookingForm) {
  bookingForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const customerName = document.getElementById("customerName")?.value.trim();
    const customerPhone = document.getElementById("customerPhone")?.value.trim();
    const customerEmail = document.getElementById("customerEmail")?.value.trim();
    const bookingType = bookingItemType.value;
    const bookingNameValue = bookingItemName.value;
    const bookingPriceValue = parsePrice(bookingItemPrice.value);
    const bookingDateValue = bookingItemDate.value;

    if (!customerName || !customerPhone || !customerEmail) {
      alert("Please fill all your details.");
      return;
    }

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer_name: customerName,
          email: customerEmail,
          phone: customerPhone,
          booking_type: bookingType,
          destination: bookingNameValue,
          package_name: bookingType === "Package" ? bookingNameValue : null,
          travel_date: bookingDateValue || new Date().toISOString().split("T")[0],
          persons: 1,
          price: bookingPriceValue
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save booking");
      }

      if (successNote) {
        successNote.textContent = "Booking saved successfully ✅";
      }

      setTimeout(() => {
        closeBookingModal();
      }, 900);
    } catch (error) {
      console.error(error);
      alert(error.message || "Server error while saving booking");
    }
  });
}

/* Contact */
async function sendContactMessage() {
  const name = document.getElementById("contactName");
  const email = document.getElementById("contactEmail");
  const subject = document.getElementById("contactSubject");
  const message = document.getElementById("contactMessage");

  if (!name || !email || !subject || !message) return;

  if (!name.value || !email.value || !subject.value || !message.value) {
    alert("Please fill all contact details.");
    return;
  }

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: name.value.trim(),
        email: email.value.trim(),
        subject: subject.value.trim(),
        message: message.value.trim()
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to send message");
    }

    alert("Message sent successfully ✅");
    document.getElementById("contactForm").reset();
  } catch (error) {
    console.error(error);
    alert(error.message || "Server error while sending message");
  }
}

window.sendContactMessage = sendContactMessage;

/* History */
async function loadHistory() {
  const historyList = document.getElementById("historyList");
  if (!historyList) return;

  try {
    const response = await fetch("/api/bookings");
    const bookings = await response.json();

    if (!response.ok) {
      throw new Error("Failed to load booking history");
    }

    if (!bookings.length) {
      historyList.innerHTML = '<p class="empty-history">No bookings found ❌</p>';
      return;
    }

    historyList.innerHTML = bookings.map((b, index) => `
      <div class="history-card">
        <h3>${index + 1}. ${b.destination || b.package_name || "Booking"}</h3>
        <p><b>Type:</b> ${b.booking_type || "-"}</p>
        <p><b>Name:</b> ${b.customer_name || "-"}</p>
        <p><b>Phone:</b> ${b.phone || "-"}</p>
        <p><b>Email:</b> ${b.email || "-"}</p>
        <p><b>Travel Date:</b> ${b.travel_date ? String(b.travel_date).split("T")[0] : "-"}</p>
        <p><b>Price:</b> ${formatPrice(b.price)}</p>
        <p><b>Booked At:</b> ${b.created_at ? new Date(b.created_at).toLocaleString() : "-"}</p>
      </div>
    `).join("");
  } catch (error) {
    console.error(error);
    historyList.innerHTML = '<p class="empty-history">Failed to load history ❌</p>';
  }
}

async function clearHistory() {
  if (!confirm("Delete all booking history?")) return;

  try {
    const response = await fetch("/api/bookings", {
      method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to clear history");
    }

    loadHistory();
  } catch (error) {
    console.error(error);
    alert(error.message || "Failed to clear history");
  }
}

window.clearHistory = clearHistory;

document.addEventListener("DOMContentLoaded", () => {
  loadHistory();
});

const dateInput = document.querySelector("#date");
const serviceSelect = document.querySelector("#service-select");
const timeSelect = document.querySelector("#time-select");
const total = document.querySelector("#total");
const form = document.querySelector("#booking-form");
const toast = document.querySelector("#toast");
const toastMessage = document.querySelector("#toast-message");
const whatsappReceipt = document.querySelector("#whatsapp-receipt");
const bookingError = document.querySelector("#booking-error");
const whatsappNumber = "917069335516";

let selectedService = serviceSelect.value;
let selectedTime = timeSelect.value;

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .split("T")[0];

dateInput.min = localToday;
dateInput.max = localToday;
dateInput.value = localToday;

const requestedService = new URLSearchParams(window.location.search).get("service");
if (requestedService) {
  const matchingService = [...serviceSelect.options].find(
    (option) => option.value.toLowerCase() === requestedService.toLowerCase()
  );
  if (matchingService) {
    serviceSelect.value = matchingService.value;
  }
}

const updateSelectedService = () => {
  const selectedOption = serviceSelect.selectedOptions[0];
  selectedService = selectedOption.value;
  total.textContent = `₹${Number(selectedOption.dataset.price).toLocaleString("en-IN")}`;
};

serviceSelect.addEventListener("change", updateSelectedService);
updateSelectedService();

timeSelect.addEventListener("change", () => {
  selectedTime = timeSelect.value;
});

form.elements.phone.addEventListener("input", () => {
  bookingError.hidden = true;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!selectedTime) {
    timeSelect.scrollIntoView({ behavior: "smooth", block: "center" });
    timeSelect.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-5px)" },
        { transform: "translateX(5px)" },
        { transform: "translateX(0)" }
      ],
      { duration: 280 }
    );
    if (toastMessage) {
      toastMessage.textContent = "Please select an appointment time.";
    }
  } else {
    const name = new FormData(form).get("name").trim();
    const phone = new FormData(form).get("phone").trim();
    const phoneDigits = phone.replace(/\D/g, "");
    const customerId = phoneDigits.length === 10
      ? `91${phoneDigits}`
      : phoneDigits.startsWith("0") && phoneDigits.length === 11
        ? `91${phoneDigits.slice(1)}`
        : phoneDigits;
    const bookingKey = `spa-booking:${dateInput.value}:${customerId}`;
    const bookingCard = document.querySelector("#booking-card");
    const confirmation = document.querySelector("#confirmation");
    const details = document.querySelector("#confirmation-details");

    if (!customerId) {
      bookingError.textContent = "Enter a valid mobile number to check today's booking limit.";
      bookingError.hidden = false;
      return;
    }

    try {
      if (localStorage.getItem(bookingKey)) {
        bookingError.textContent = "This mobile number already has a booking request for today. Only one booking per customer is allowed each day.";
        bookingError.hidden = false;
        return;
      }
      localStorage.setItem(bookingKey, "1");
    } catch (error) {
      console.error("Unable to check or save the daily booking limit.", error);
      bookingError.textContent = "We couldn't check today's booking limit in this browser. Please allow site storage and try again.";
      bookingError.hidden = false;
      return;
    }

    bookingError.hidden = true;
    const appointmentDate = new Date(`${dateInput.value}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    const receipt = [
      "SPA BOOKING REQUEST",
      "Spa: Glory Wellness, Rajkot",
      `Customer: ${name}`,
      `Mobile: ${phone}`,
      `Service: ${selectedService}`,
      `Price: ${total.textContent}`,
      `Date: ${appointmentDate}`,
      `Time: ${selectedTime}`
    ].join("\n");
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(receipt)}`;

    details.textContent = `${name} · ${selectedService} · ${appointmentDate} · ${selectedTime}`;
    whatsappReceipt.href = whatsappUrl;
    bookingCard.hidden = true;
    confirmation.hidden = false;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    window.history.replaceState(
      {},
      "",
      `booking.html?service=${encodeURIComponent(selectedService)}&date=${encodeURIComponent(dateInput.value)}&time=${encodeURIComponent(selectedTime)}`
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (toast) {
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 4000);
  }
});

const contactForm = document.getElementById("contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", function(event) {
        event.preventDefault();

        document.getElementById("contact-message").textContent =
            "Thank you! Your demo message has been recorded on this page.";

        contactForm.reset();
    });
}

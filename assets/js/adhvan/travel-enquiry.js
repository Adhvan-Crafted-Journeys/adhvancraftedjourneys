(function ($) {
  "use strict";

  const travelEnquiryForm = document.querySelector("#travel-enquiry-form");
  if (travelEnquiryForm) {
    let travelFormSubmitted = false;
    let isSubmitting = false;

    const serviceInput = travelEnquiryForm.querySelector("#travel-service");
    const subcategoryInput = travelEnquiryForm.querySelector("#travel-subcategory");
    const subcategoryWrapper = travelEnquiryForm.querySelector(
      "#travel-subcategory-wrapper"
    );
    const dynamicFieldsContainer = travelEnquiryForm.querySelector(
      "#travel-dynamic-fields"
    );
    const status = travelEnquiryForm.querySelector("#travel-enquiry-status");
    const submitButton = travelEnquiryForm.querySelector(
      'button[type="submit"]'
    );
    const submitButtonLabel = submitButton?.querySelector("span");
    const originalSubmitLabel = "Submit Enquiry";
    const submitNote = travelEnquiryForm.querySelector(".travel-enquiry__note");

    const enquiryEndpoint =
      "https://n8n.adhvancraftedjourneys.com/webhook/b4b143e3-cd62-4fd1-a4cd-83f27b3fedbd";

    const serviceApiNames = {
      "flight-bookings": "Flight Booking",
      "tour-packages": "Tour Packages",
      "hotel-reservations": "Hotel Reservations",
      "visa-assistance": "Visa Assistance",
      "passport-services": "Passport Services",
      "travel-insurance": "Travel Insurance",
      "forex-services": "Forex Services",
      transportation: "Transportation"
    };

    const apiFieldNames = {
      "flight-bookings": {
        origin: "from",
        destination: "destination",
        departure: "travelDate"
      },
      "tour-packages": {
        tourType: "tourType",
        region: "packageType",
        destination: "preferredDestination",
        departure: "travelDate"
      },
      "hotel-reservations": {
        destination: "cityDestination",
        hotelCategory: "hotelCategory",
        checkIn: "checkInDate"
      },
      "visa-assistance": {
        destination: "destinationCountry",
        visaType: "visaType"
      },
      "passport-services": {
        passportType: "passportServiceType"
      },
      "travel-insurance": {
        destination: "destinationCountry",
        departure: "travelDate",
        travellers: "numberOfTravellers"
      },
      "forex-services": {
        currency: "requiredCurrency",
        amount: "approxAmount"
      },
      transportation: {
        vehicleType: "vehicleType",
        origin: "pickupLocation",
        destination: "dropOffLocation",
        departure: "travelDate"
      }
    };

    const successModalConfig = {
      "flight-bookings": {
        image: "assets/images/services/flight-bookings.webp",
        icon: "fas fa-plane",
        heading: "Your Flight Enquiry is Received!",
        description:
          "Our flight experts will help you explore the best routes and fares. We'll get in touch with you shortly."
      },
      "tour-packages": {
        image: "assets/images/services/tour-packages.webp",
        icon: "fas fa-globe-americas",
        heading: "Your Dream Journey Starts Here!",
        description:
          "Let's create a memorable travel experience tailored just for you. Our travel experts will connect with you soon."
      },
      "hotel-reservations": {
        image: "assets/images/services/hotel-reservations.webp",
        icon: "fas fa-hotel",
        heading: "Your Stay Enquiry is Received!",
        description:
          "We'll help you find the perfect stay for your journey. Our team will assist you with suitable accommodation options."
      },
      "visa-assistance": {
        image: "assets/images/services/visa-assistance.webp",
        icon: "fas fa-passport",
        heading: "Your Visa Enquiry is Received!",
        description:
          "Our team will guide you through the visa assistance process and help you understand the next steps."
      },
      "passport-services": {
        image: "assets/images/services/passport-services.webp",
        icon: "fas fa-file-alt",
        heading: "Your Passport Enquiry is Received!",
        description:
          "Thank you for contacting us. Our team will assist you with your passport service requirements."
      },
      "travel-insurance": {
        image: "assets/images/services/travel-insurance.webp",
        icon: "fas fa-shield-alt",
        heading: "Travel with Confidence!",
        description:
          "Your travel insurance enquiry has been received. Our team will help you explore suitable coverage options."
      },
      "forex-services": {
        image: "assets/images/services/forex-services.webp",
        icon: "fas fa-hand-holding-usd",
        heading: "Your Forex Enquiry is Received!",
        description:
          "We'll help you with your foreign currency requirements and guide you through the available options."
      },
      transportation: {
        image: "assets/images/services/transportation.webp",
        icon: "fas fa-shuttle-van",
        heading: "Your Ride Enquiry is Received!",
        description:
          "We'll help arrange comfortable and convenient transportation according to your travel requirements."
      },
      default: {
        image: "",
        icon: "fas fa-check",
        heading: "Your Enquiry Has Been Received!",
        description:
          "Thank you for contacting Adhvan Crafted Journeys. Our team will get in touch with you shortly."
      }
    };

    const successModal = document.querySelector("#enquiry-success-modal");
    const successModalImage = successModal?.querySelector(
      "#enquiry-success-image"
    );
    const successModalImageWrap = successModal?.querySelector(
      ".enquiry-success-modal__image-wrap"
    );
    const successModalCategoryIcon = successModal?.querySelector(
      "#enquiry-success-category-icon"
    );
    const successModalTitle = successModal?.querySelector(
      "#enquiry-success-title"
    );
    const successModalMessage = successModal?.querySelector(
      "#enquiry-success-message"
    );
    const successModalCloseButton = successModal?.querySelector(
      ".enquiry-success-modal__close"
    );
    const successModalContinueButton = successModal?.querySelector(
      ".enquiry-success-modal__button"
    );
    let successModalCloseTimeout;
    let successModalReturnFocus;
    let successModalWasBodyLocked = false;
    let isSuccessModalClosing = false;

    function showEnquirySuccessModal(category) {
      if (
        !successModal ||
        !successModalImage ||
        !successModalImageWrap ||
        !successModalCategoryIcon ||
        !successModalTitle ||
        !successModalMessage
      ) {
        return;
      }

      const config = successModalConfig[category] || successModalConfig.default;
      successModalTitle.textContent = config.heading;
      successModalMessage.textContent = config.description;

      const categoryIcon = document.createElement("i");
      categoryIcon.className = config.icon;
      categoryIcon.setAttribute("aria-hidden", "true");
      successModalCategoryIcon.replaceChildren(categoryIcon);

      successModalImageWrap.classList.remove("has-image");
      if (config.image) {
        successModalImage.hidden = false;
        successModalImage.src = config.image;
        if (successModalImage.complete && successModalImage.naturalWidth > 0) {
          successModalImageWrap.classList.add("has-image");
        }
      } else {
        successModalImage.removeAttribute("src");
        successModalImage.hidden = true;
      }

      window.clearTimeout(successModalCloseTimeout);
      isSuccessModalClosing = false;
      successModalReturnFocus = submitButton || document.activeElement;
      successModalWasBodyLocked = document.body.classList.contains("locked");
      document.body.classList.add("locked");
      successModal.hidden = false;
      successModal.setAttribute("aria-hidden", "false");

      window.requestAnimationFrame(function () {
        successModal.classList.add("is-open");
        successModalCloseButton?.focus();
      });
    }

    function closeEnquirySuccessModal() {
      if (
        !successModal ||
        successModal.hidden ||
        isSuccessModalClosing
      ) {
        return;
      }

      isSuccessModalClosing = true;
      successModal.classList.remove("is-open");
      successModal.setAttribute("aria-hidden", "true");

      if (!successModalWasBodyLocked) {
        document.body.classList.remove("locked");
      }

      const returnFocus = successModalReturnFocus;
      if (returnFocus?.isConnected) {
        returnFocus.focus({ preventScroll: true });
      } else {
        serviceInput?.focus({ preventScroll: true });
      }

      successModalCloseTimeout = window.setTimeout(function () {
        successModal.hidden = true;
        isSuccessModalClosing = false;
      }, 240);
    }

    if (successModalImage && successModalImageWrap) {
      successModalImage.addEventListener("load", function () {
        successModalImageWrap.classList.add("has-image");
      });
      successModalImage.addEventListener("error", function () {
        successModalImage.hidden = true;
        successModalImageWrap.classList.remove("has-image");
      });
    }

    successModalCloseButton?.addEventListener(
      "click",
      closeEnquirySuccessModal
    );
    successModalContinueButton?.addEventListener(
      "click",
      closeEnquirySuccessModal
    );
    successModal?.addEventListener("click", function (event) {
      if (
        event.target === successModal ||
        event.target === successModal.querySelector(".enquiry-success-modal__overlay")
      ) {
        closeEnquirySuccessModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (!successModal || successModal.hidden || isSuccessModalClosing) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        closeEnquirySuccessModal();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = successModal.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        event.preventDefault();
      } else if (
        event.shiftKey &&
        (document.activeElement === firstElement ||
          !successModal.contains(document.activeElement))
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === lastElement ||
          !successModal.contains(document.activeElement))
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    });

    document.addEventListener("focusin", function (event) {
      if (
        successModal &&
        !successModal.hidden &&
        successModal.classList.contains("is-open") &&
        !isSuccessModalClosing &&
        !successModal.contains(event.target)
      ) {
        successModalCloseButton?.focus();
      }
    });

    // Service-specific fields.

    const commonCustomerFields = [
      {
        id: "travel-name",
        name: "name",
        label: "Full Name",
        type: "text",
        required: true,
        autocomplete: "name",
        placeholder: "Enter your full name"
      },
      {
        id: "travel-phone",
        name: "phone",
        label: "WhatsApp Number",
        type: "tel",
        required: true,
        autocomplete: "tel",
        placeholder: "Enter your WhatsApp number"
      },
      {
        id: "travel-email",
        name: "email",
        label: "Email Address",
        type: "email",
        required: true,
        autocomplete: "email",
        placeholder: "Enter your email address"
      }
    ];

    let phoneInputInstance = null;

    // Ensure the IDs match the IDs generated by your dynamic-field renderer.
    const serviceFields = {
      "flight-bookings": [
        {
          id: "travel-origin",
          name: "origin",
          label: "From",
          type: "text",
          required: true
        },
        {
          id: "travel-destination",
          name: "destination",
          label: "Destination",
          type: "text",
          required: true
        },
        {
          id: "travel-departure",
          name: "departure",
          label: "Travel Date",
          type: "date",
          required: true
        }
      ],

      "tour-packages": [
        {
          id: "tour-ype",
          name: "tourType",
          label: "Tour Type",
          type: "select",
          required: true,
          options: [
            ["family-packages", "Family Packages"],
            ["couples-packages", "Couples Packages"],
            ["corporate-mice-travel", "Corporate & MICE Travel"],
            ["educational-college-tours", "Educational & College Tours"],
            ["spiritual-temple-tours", "Spiritual & Temple Tours"],
            ["group-incentive-trips", "Group & Incentive Trips"]
          ]
        },
        {
          id: "travel-region",
          name: "region",
          label: "Package Type",
          type: "select",
          required: true,
          options: [
            ["domestic", "Domestic"],
            ["international", "International"]
          ]
        },
        {
          id: "travel-destination",
          name: "destination",
          label: "Preferred Destination",
          type: "text",
          required: true
        },
        {
          id: "travel-departure",
          name: "departure",
          label: "Travel Date",
          type: "date",
          required: true
        }
      ],

      "hotel-reservations": [
        {
          id: "travel-destination",
          name: "destination",
          label: "City / Destination",
          type: "text",
          required: true
        },
        {
          id: "travel-hotel-category",
          name: "hotelCategory",
          label: "Hotel Category",
          type: "select",
          required: true,
          options: [
            ["3-star", "3-Star"],
            ["4-star", "4-Star"],
            ["5-star", "5-Star"],
            ["luxury", "Luxury"],
            ["any", "Any Category"]
          ]
        },
        {
          id: "travel-check-in",
          name: "checkIn",
          label: "Check-in Date",
          type: "date",
          required: true
        }
      ],

      "visa-assistance": [
        {
          id: "travel-destination",
          name: "destination",
          label: "Destination Country",
          type: "text",
          required: true
        },
        {
          id: "travel-visa-type",
          name: "visaType",
          label: "Visa Type",
          type: "select",
          required: true,
          options: [
            ["tourist", "Tourist"],
            ["business", "Business"],
          ]
        }
      ],

      "passport-services": [
        {
          id: "travel-passport-type",
          name: "passportType",
          label: "Passport Service",
          type: "select",
          required: true,
          options: [
            ["new", "New Passport"],
            ["renewal", "Renewal"],
            ["reissue", "Reissue"]
          ]
        }
      ],

      "travel-insurance": [
        {
          id: "travel-destination",
          name: "destination",
          label: "Destination Country",
          type: "text",
          required: true
        },
        {
          id: "travel-departure",
          name: "departure",
          label: "Travel Date",
          type: "date",
          required: true
        },
        {
          id: "travel-travellers",
          name: "travellers",
          label: "Number of Travellers",
          type: "number",
          min: 1,
          required: true
        }
      ],

      "forex-services": [
        {
          id: "travel-currency",
          name: "currency",
          label: "Required Currency",
          type: "text",
          required: true
        },
        {
          id: "travel-amount",
          name: "amount",
          label: "Approximate Amount",
          type: "number",
          min: 1,
          required: true
        }
      ],

      transportation: [
        {
          id: "travel-vehicle-type",
          name: "vehicleType",
          label: "Vehicle Type",
          type: "select",
          required: true,
          options: [
            ["car", "Car / Taxi"],
            ["suv", "SUV"],
            ["tempo-traveller", "Tempo Traveller"],
            ["bus", "Bus"],
            ["coach", "Coach"],
            ["others", "Others"]
          ]
        },
        {
          id: "travel-origin",
          name: "origin",
          label: "Pickup Location",
          type: "text",
          required: true
        },
        {
          id: "travel-destination",
          name: "destination",
          label: "Drop-off Location",
          type: "text",
          required: true
        },
        {
          id: "travel-departure",
          name: "departure",
          label: "Travel Date",
          type: "date",
          required: true
        }
      ]
    };

    const fieldLabels = {
      tripType: "Trip Type",
      origin: "From",
      destination: "Destination",
      departure: "Departure Date",
      return: "Return Date",
      travelClass: "Travel Class",
      adults: "Adults",
      children: "Children",
      infants: "Infants",
      region: "Package Type",
      budget: "Approximate Budget",
      hotelCategory: "Hotel Category",
      checkIn: "Check-in Date",
      checkOut: "Check-out Date",
      rooms: "Rooms",
      guests: "Guests",
      visaType: "Visa Type",
      nationality: "Nationality",
      applicants: "Applicants",
      passportType: "Passport Service",
      travellers: "Travellers",
      coverage: "Coverage",
      currency: "Currency",
      amount: "Amount",
      forexType: "Forex Service",
      vehicleType: "Vehicle Type",
      pickupTime: "Pickup Time",
      passengers: "Passengers"
    };

    function getVisibleFields() {
      return Array.from(
        travelEnquiryForm.querySelectorAll("input, select, textarea")
      ).filter(function (field) {
        return (
          !field.disabled &&
          !field.closest("[hidden]") &&
          field.type !== "hidden"
        );
      });
    }

    function getFieldErrorElement(field) {
      let error = document.getElementById(`${field.id}-error`);

      if (!error) {
        error = document.createElement("span");
        error.id = `${field.id}-error`;
        error.className = "travel-enquiry__error";
        error.hidden = true;
        field.insertAdjacentElement("afterend", error);
      }

      return error;
    }

    function showTravelFieldError(field, message) {
      const error = getFieldErrorElement(field);

      if (message) {
        field.setAttribute("aria-invalid", "true");
      } else {
        field.removeAttribute("aria-invalid");
      }

      error.textContent = message;
      error.hidden = !message;
    }

    function getTravelFieldError(field) {
      if (
        field.disabled ||
        field.type === "hidden" ||
        field.closest("[hidden]")
      ) {
        return "";
      }

      const value = String(field.value || "").trim();

      if (
        field === serviceInput &&
        !Object.prototype.hasOwnProperty.call(serviceApiNames, value)
      ) {
        return "Please select service category.";
      }

      if (field.required && !value.trim()) {
        const label =
          field.labels?.[0]?.textContent?.replace("*", "").trim() ||
          fieldLabels[field.name] ||
          "this field";

        return `Please enter ${label.toLowerCase()}.`;
      }

      if (!value) return "";

      if (field.id === "travel-phone") {
        if (phoneInputInstance && window.intlTelInput?.utils) {
          try {
            if (!phoneInputInstance.isValidNumber()) {
              return "Enter a valid WhatsApp number for the selected country.";
            }
          } catch {
            const digits = value.replace(/\D/g, "");
            if (digits.length < 7 || digits.length > 15) {
              return "Enter a valid phone number with 7 to 15 digits.";
            }
          }
        } else {
          const digits = value.replace(/\D/g, "");
          if (!/^\+?[0-9\s().-]+$/.test(value) || digits.length < 7 || digits.length > 15) {
            return "Enter a valid phone number with 7 to 15 digits.";
          }
        }
      }

      if (field.id === "travel-email") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return "Enter a valid email address.";
        }
      }

      if (field.type === "number") {
        const number = Number(value);
        const min = field.min === "" ? null : Number(field.min);
        const max = field.max === "" ? null : Number(field.max);

        if (!Number.isInteger(number)) {
          return "Please enter a whole number.";
        }

        if (min !== null && number < min) {
          return `Please enter a value of at least ${min}.`;
        }

        if (max !== null && number > max) {
          return `Please enter a value no greater than ${max}.`;
        }
      }

      if (field.type === "date" && field.min && value < field.min) {
        return "Please select a date that is not earlier than the permitted date.";
      }

      const departure = travelEnquiryForm.querySelector(
        '[name="departure"]:not([disabled])'
      );
      const returnDate = travelEnquiryForm.querySelector(
        '[name="return"]:not([disabled])'
      );

      if (
        field.name === "return" &&
        departure?.value &&
        value < departure.value
      ) {
        return "Return date cannot be earlier than departure date.";
      }

      if (
        field.name === "checkOut" &&
        travelEnquiryForm.querySelector('[name="checkIn"]')?.value &&
        value <=
        travelEnquiryForm.querySelector('[name="checkIn"]').value
      ) {
        return "Check-out must be after check-in.";
      }

      return "";
    }

    function validateTravelForm() {
      let firstInvalidField = null;

      getVisibleFields().forEach(function (field) {
        const message = getTravelFieldError(field);
        showTravelFieldError(field, message);

        if (message && !firstInvalidField) {
          firstInvalidField = field;
        }
      });

      if (firstInvalidField) {
        firstInvalidField.focus();
        return false;
      }

      return true;
    }

    function getSelectedText(field) {
      if (!field) return "";

      if (field.tagName === "SELECT") {
        return field.selectedOptions[0]?.textContent?.trim() || field.value;
      }

      return String(field.value || "").trim();
    }

    function buildEnquiryPayload() {
      const category = serviceInput.value;
      const values = new FormData(travelEnquiryForm);
      const payload = {
        serviceCategory: serviceApiNames[category],
        fullName: String(values.get("name") || "").trim(),
        whatsappNo: phoneInputInstance
          ? phoneInputInstance.getNumber()
          : String(values.get("phone") || "").trim(),
        emailId: String(values.get("email") || "").trim(),
        additionalRequirements: String(values.get("requirements") || "").trim()
      };
      const fieldNames = apiFieldNames[category] || {};

      (serviceFields[category] || []).forEach(function (config) {
        const apiFieldName = fieldNames[config.name];
        const field = travelEnquiryForm.querySelector(`#${config.id}`);
        const value = getSelectedText(field);

        if (!apiFieldName || !value) return;

        payload[apiFieldName] =
          field.type === "number" ? Number(value) : value;
      });

      return payload;
    }

    async function submitEnquiry(payload) {
      const response = await fetch(enquiryEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const responseText = await response.text();
      const contentType = response.headers.get("content-type") || "";
      let responseData = null;

      if (responseText && contentType.includes("application/json")) {
        try {
          responseData = JSON.parse(responseText);
        } catch {
          throw new Error("The enquiry service returned an invalid response.");
        }
      }

      if (!response.ok) {
        throw new Error("The enquiry could not be submitted.");
      }

      if (
        responseData &&
        typeof responseData === "object" &&
        (responseData.success === false || responseData.ok === false)
      ) {
        throw new Error("The enquiry could not be submitted.");
      }
    }

    function renderServiceFields() {
      const category = serviceInput.value;
      const fields = [
        ...(serviceFields[category] || []),
        ...commonCustomerFields
      ];

      if (subcategoryWrapper) {
        const isTourPackage = category === "tour-packages";
        subcategoryWrapper.hidden = !isTourPackage;

        if (subcategoryInput) {
          subcategoryInput.required = isTourPackage;

          if (!isTourPackage) {
            subcategoryInput.value = "";
            showTravelFieldError(subcategoryInput, "");
          }
        }
      }

      if (phoneInputInstance) {
        phoneInputInstance.destroy();
        phoneInputInstance = null;
      }

      dynamicFieldsContainer.replaceChildren();

      fields.forEach(function (config) {
        const wrapper = document.createElement("div");
        wrapper.className = "travel-enquiry__field";

        const label = document.createElement("label");
        label.htmlFor = config.id;
        label.textContent = config.label;

        if (config.required) {
          const required = document.createElement("span");
          required.textContent = " *";
          required.setAttribute("aria-hidden", "true");
          label.appendChild(required);
        }

        let field;

        if (config.type === "select") {
          field = document.createElement("select");

          const placeholder = document.createElement("option");
          placeholder.value = "";
          placeholder.textContent = `Select ${config.label}`;
          field.appendChild(placeholder);

          config.options.forEach(function ([value, text]) {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = text;
            field.appendChild(option);
          });
        } else {
          field = document.createElement("input");
          field.type = config.type;
        }

        field.id = config.id;
        field.name = config.name;
        field.required = Boolean(config.required);

        if (config.min !== undefined) {
          field.min = String(config.min);
        }

        if (config.type === "number") {
          field.step = "1";
        }

        if (config.type === "date") {
          const today = new Date();
          const localToday = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
          ].join("-");

          field.min = localToday;
        }

        field.setAttribute("aria-describedby", `${config.id}-error`);

        const error = document.createElement("span");
        error.id = `${config.id}-error`;
        error.className = "travel-enquiry__error";
        error.hidden = true;

        wrapper.append(label, field, error);
        dynamicFieldsContainer.appendChild(wrapper);

        if (field.id === "travel-phone" && typeof window.intlTelInput === "function") {
          phoneInputInstance = window.intlTelInput(field, {
            initialCountry: "in",
            separateDialCode: true,
            nationalMode: true,
            countrySearch: true,
            preferredCountries: ["in", "us", "gb", "ae", "sg", "au", "ca"],
            autoPlaceholder: "polite",
            loadUtils: () =>
              import("https://cdn.jsdelivr.net/npm/intl-tel-input@25.3.1/build/js/utils.js")
          });

          phoneInputInstance.promise.catch(function (error) {
            console.warn("International phone validation utilities could not be loaded.", error);
          });
        }

        field.addEventListener("blur", function () {
          showTravelFieldError(field, getTravelFieldError(field));
        });

        if (config.autocomplete) {
          field.autocomplete = config.autocomplete;
        }

        if (config.placeholder) {
          field.placeholder = config.placeholder;
        }

        ["input", "change"].forEach(function (eventName) {
          field.addEventListener(eventName, function () {
            if (
              travelFormSubmitted ||
              field.getAttribute("aria-invalid") === "true"
            ) {
              showTravelFieldError(field, getTravelFieldError(field));
            }

            if (field.name === "departure") {
              const returnField = dynamicFieldsContainer.querySelector(
                '[name="return"]'
              );

              if (returnField) {
                returnField.min = field.value || returnField.min;
                showTravelFieldError(
                  returnField,
                  getTravelFieldError(returnField)
                );
              }
            }
          });
        });
      });
    }

    function updateServiceFields() {
      const shouldValidateService =
        travelFormSubmitted ||
        serviceInput.getAttribute("aria-invalid") === "true";

      renderServiceFields();
      travelFormSubmitted = false;

      if (shouldValidateService) {
        showTravelFieldError(serviceInput, getTravelFieldError(serviceInput));
      }

      if (status) {
        status.hidden = true;
        status.textContent = "";
        status.classList.remove("travel-enquiry__status--error");
      }
    }

    serviceInput?.addEventListener("change", updateServiceFields);

    subcategoryInput?.addEventListener("change", function () {
      if (travelFormSubmitted) {
        showTravelFieldError(
          subcategoryInput,
          getTravelFieldError(subcategoryInput)
        );
      }
    });

    // Common fields.
    const commonFields = travelEnquiryForm.querySelectorAll(
      "#travel-name, #travel-phone, #travel-email, #travel-requirements"
    );

    commonFields.forEach(function (field) {
      field.addEventListener("blur", function () {
        showTravelFieldError(field, getTravelFieldError(field));
      });

      ["input", "change"].forEach(function (eventName) {
        field.addEventListener(eventName, function () {
          if (
            travelFormSubmitted ||
            field.getAttribute("aria-invalid") === "true"
          ) {
            showTravelFieldError(field, getTravelFieldError(field));
          }
        });
      });
    });

    if (submitButtonLabel) {
      submitButtonLabel.textContent = "Submit Enquiry";
    } else if (submitButton) {
      submitButton.textContent = "Submit Enquiry";
    }

    if (submitNote) {
      submitNote.textContent =
        "Submit your enquiry and our travel team will get back to you.";
    }

    travelEnquiryForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      if (isSubmitting) return;

      travelFormSubmitted = true;

      if (status) {
        status.hidden = true;
        status.textContent = "";
        status.classList.remove("travel-enquiry__status--error");
      }

      if (phoneInputInstance) {
        try {
          await phoneInputInstance.promise;
        } catch (error) {
          console.warn("Continuing with basic phone validation because phone utilities failed to load.", error);
        }
      }

      if (!validateTravelForm()) {
        return;
      }

      isSubmitting = true;
      if (submitButton) {
        submitButton.disabled = true;
      }
      if (submitButtonLabel) {
        submitButtonLabel.textContent = "Submitting...";
      } else if (submitButton) {
        submitButton.textContent = "Submitting...";
      }

      try {
        const submittedCategory = serviceInput.value;
        await submitEnquiry(buildEnquiryPayload());

        travelEnquiryForm.reset();
        renderServiceFields();
        travelFormSubmitted = false;
        travelEnquiryForm
          .querySelectorAll(".travel-enquiry__error")
          .forEach(function (error) {
            error.textContent = "";
            error.hidden = true;
          });
        travelEnquiryForm
          .querySelectorAll("[aria-invalid]")
          .forEach(function (field) {
            field.removeAttribute("aria-invalid");
          });

        if (status) {
          status.textContent =
            "Thank you! Your enquiry has been submitted successfully.";
          status.hidden = false;
          status.classList.remove("travel-enquiry__status--error");
        }

        showEnquirySuccessModal(submittedCategory);

        try {
          const tracking = window.adhvanTracking;
          if (typeof tracking?.track !== "function") {
            console.warn("Lead conversion tracking is unavailable.");
          } else {
            tracking.track("generate_lead", {
              form_name: travelEnquiryForm.id || "travel-enquiry-form",
              service_type: submittedCategory
            });
          }
        } catch {
          console.warn("Lead conversion tracking failed.");
        }
      } catch (error) {
        console.error("Travel enquiry submission failed.", error);
        if (status) {
          status.textContent =
            "We couldn't submit your enquiry right now. Please try again.";
          status.hidden = false;
          status.classList.add("travel-enquiry__status--error");
        }
      } finally {
        isSubmitting = false;
        if (submitButton) {
          submitButton.disabled = false;
        }
        if (submitButtonLabel) {
          submitButtonLabel.textContent = originalSubmitLabel;
        } else if (submitButton) {
          submitButton.textContent = originalSubmitLabel;
        }
      }
    });

    // Render the fields for the initially selected category.
    if (serviceInput && dynamicFieldsContainer) {
      renderServiceFields();
    }

    // Visa Assistance CTA.
    const visaAssistanceCta = document.querySelector(
      ".visa-assistance__button--primary"
    );

    if (visaAssistanceCta) {
      visaAssistanceCta.addEventListener("click", function (event) {
        event.preventDefault();

        if (serviceInput) {
          serviceInput.value = "visa-assistance";
          serviceInput.dispatchEvent(new Event("change", { bubbles: true }));
        }

        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        document.querySelector("#plan-your-trip")?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start"
        });
      });
    }
  }

})(jQuery);

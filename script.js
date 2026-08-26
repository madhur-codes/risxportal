const API_BASE = "http://localhost:5000/api";
const API_URL =
    "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", () => {

    // ======================================================
    // DOM
    // ======================================================

    const loader = document.getElementById("loader");
    const progressBar = document.getElementById("progressBar");
    const particles = document.getElementById("particles");

    const loginButton = document.getElementById("loginButton");
    const userArea = document.getElementById("userArea");
    const navUserName = document.getElementById("navUserName");
    const logoutButton = document.getElementById("logoutButton");

    const ordersNav = document.getElementById("ordersNav");
    const ordersSection = document.getElementById("orders");

    const dashboard = document.getElementById("dashboard");
    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileRole = document.getElementById("profileRole");

    const dashboardOrdersButton =
        document.getElementById("dashboardOrdersButton");

    const authModal =
        document.getElementById("authModal");

    const closeAuth =
        document.getElementById("closeAuth");

    const loginFormContainer =
        document.getElementById("loginFormContainer");

    const registerFormContainer =
        document.getElementById("registerFormContainer");

    const otpFormContainer =
        document.getElementById("otpFormContainer");

    const loginForm =
        document.getElementById("loginForm");

    const registerForm =
        document.getElementById("registerForm");

    const otpForm =
        document.getElementById("otpForm");

    const showRegister =
        document.getElementById("showRegister");

    const showLogin =
        document.getElementById("showLogin");

    const backToRegister =
        document.getElementById("backToRegister");

    const loginMessage =
        document.getElementById("loginMessage");

    const registerMessage =
        document.getElementById("registerMessage");

    const otpMessage =
        document.getElementById("otpMessage");

    const otpInput =
        document.getElementById("otpInput");

    const otpEmailDisplay =
        document.getElementById("otpEmailDisplay");

    const verifyOtpButton =
        document.getElementById("verifyOtpButton");

    const resendOtpButton =
        document.getElementById("resendOtpButton");

    const servicesGrid =
        document.getElementById("servicesGrid");

    const ordersContainer =
        document.getElementById("ordersContainer");

    const refreshOrders =
        document.getElementById("refreshOrders");

    const orderModal =
        document.getElementById("orderModal");

    const closeOrder =
        document.getElementById("closeOrder");

    const orderServiceName =
        document.getElementById("orderServiceName");

    const orderServicePrice =
        document.getElementById("orderServicePrice");

    const orderQuantity =
        document.getElementById("orderQuantity");

    const orderTotal =
        document.getElementById("orderTotal");

    const confirmOrder =
        document.getElementById("confirmOrder");

    const orderMessage =
        document.getElementById("orderMessage");
const serviceDetailsModal =
    document.getElementById("serviceDetailsModal");

const closeServiceDetails =
    document.getElementById("closeServiceDetails");

const serviceDetailsForm =
    document.getElementById("serviceDetailsForm");

const serviceDetailsMessage =
    document.getElementById("serviceDetailsMessage");

const recoveryName =
    document.getElementById("recoveryName");

const recoveryMobile =
    document.getElementById("recoveryMobile");

const recoveryUsername =
    document.getElementById("recoveryUsername");

const recoveryEmail =
    document.getElementById("recoveryEmail");

const continueToPayment =
    document.getElementById("continueToPayment");


    // ======================================================
    // STATE
    // ======================================================

    let currentUser = null;
let selectedService = null;
let serviceDetails = null;


    // ======================================================
    // LOADER
    // ======================================================

    window.addEventListener("load", () => {

        setTimeout(() => {

            if (!loader) return;

            loader.style.opacity = "0";
            loader.style.pointerEvents = "none";

            setTimeout(() => {
                loader.style.display = "none";
            }, 500);

        }, 500);

    });


    // ======================================================
    // PARTICLES
    // ======================================================

    function createParticles() {

        if (!particles) return;

        particles.innerHTML = "";

        for (let i = 0; i < 35; i++) {

            const particle =
                document.createElement("span");

            particle.style.left =
                Math.random() * 100 + "%";

            particle.style.animationDelay =
                Math.random() * 15 + "s";

            particle.style.animationDuration =
                10 + Math.random() * 15 + "s";

            particles.appendChild(particle);
        }
    }

    createParticles();


    // ======================================================
    // SCROLL PROGRESS
    // ======================================================

    window.addEventListener("scroll", () => {

        if (!progressBar) return;

        const scrollTop =
            window.scrollY;

        const documentHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const progress =
            documentHeight > 0
                ? (scrollTop / documentHeight) * 100
                : 0;

        progressBar.style.width =
            `${progress}%`;

    });


    // ======================================================
    // AUTH STORAGE
    // ======================================================

    function getToken() {

        return localStorage.getItem(
            "risx_token"
        );

    }


    function getStoredUser() {

        const storedUser =
            localStorage.getItem(
                "risx_user"
            );

        if (!storedUser) {
            return null;
        }

        try {

            return JSON.parse(
                storedUser
            );

        } catch (error) {

            console.error(
                "Invalid stored user:",
                error
            );

            return null;
        }

    }


    function saveAuth(token, user) {

        if (!token || !user) {
            return false;
        }

        localStorage.setItem(
            "risx_token",
            token
        );

        localStorage.setItem(
            "risx_user",
            JSON.stringify(user)
        );

        return true;
    }


    function clearAuth() {

        localStorage.removeItem(
            "risx_token"
        );

        localStorage.removeItem(
            "risx_user"
        );

        currentUser = null;
    }


    // ======================================================
    // NAVBAR / DASHBOARD
    // ======================================================

    function updateNavbar() {

        if (currentUser) {

            if (loginButton) {
                loginButton.style.display =
                    "none";
            }

            if (userArea) {
                userArea.style.display =
                    "flex";
            }

            if (navUserName) {
                navUserName.textContent =
                    currentUser.name || "User";
            }

            if (ordersNav) {
                ordersNav.style.display =
                    "block";
            }

            if (ordersSection) {
                ordersSection.style.display =
                    "block";
            }

            if (dashboard) {
                dashboard.style.display =
                    "block";
            }

            if (profileName) {
                profileName.textContent =
                    currentUser.name || "User";
            }

            if (profileEmail) {
                profileEmail.textContent =
                    currentUser.email || "";
            }

            if (profileRole) {
                profileRole.textContent =
                    currentUser.role || "CUSTOMER";
            }

        } else {

            if (loginButton) {
                loginButton.style.display =
                    "inline-flex";
            }

            if (userArea) {
                userArea.style.display =
                    "none";
            }

            if (ordersNav) {
                ordersNav.style.display =
                    "none";
            }

            if (ordersSection) {
                ordersSection.style.display =
                    "none";
            }

            if (dashboard) {
                dashboard.style.display =
                    "none";
            }
        }

    }


    // ======================================================
    // AUTH MODAL
    // ======================================================

    function openLogin() {

        if (!authModal) return;

        authModal.classList.add("active");
        authModal.style.display = "flex";

        showLoginForm();

    }


    function closeAuthModal() {

        if (!authModal) return;

        authModal.classList.remove("active");
        authModal.style.display = "none";

    }


    function showLoginForm() {

        if (loginFormContainer) {
            loginFormContainer.style.display =
                "block";
        }

        if (registerFormContainer) {
            registerFormContainer.style.display =
                "none";
        }

        if (otpFormContainer) {
            otpFormContainer.style.display =
                "none";
        }

        clearMessages();

    }


    function showRegisterForm() {

        if (loginFormContainer) {
            loginFormContainer.style.display =
                "none";
        }

        if (registerFormContainer) {
            registerFormContainer.style.display =
                "block";
        }

        if (otpFormContainer) {
            otpFormContainer.style.display =
                "none";
        }

        clearMessages();

    }


    function showOTPForm(email) {

        if (loginFormContainer) {
            loginFormContainer.style.display =
                "none";
        }

        if (registerFormContainer) {
            registerFormContainer.style.display =
                "none";
        }

        if (otpFormContainer) {
            otpFormContainer.style.display =
                "block";
        }

        if (otpEmailDisplay) {
            otpEmailDisplay.textContent =
                `OTP sent to ${email}`;
        }

        if (otpInput) {
            otpInput.value = "";
            otpInput.focus();
        }

        if (otpMessage) {
            otpMessage.textContent = "";
            otpMessage.className =
                "auth-message";
        }

        sessionStorage.setItem(
            "risx_verification_email",
            email
        );

    }


    function clearMessages() {

        if (loginMessage) {
            loginMessage.textContent = "";
            loginMessage.className =
                "auth-message";
        }

        if (registerMessage) {
            registerMessage.textContent = "";
            registerMessage.className =
                "auth-message";
        }

        if (otpMessage) {
            otpMessage.textContent = "";
            otpMessage.className =
                "auth-message";
        }

        if (orderMessage) {
            orderMessage.textContent = "";
            orderMessage.className =
                "auth-message";
        }

    }


    function showLoginMessage(
        message,
        success = false
    ) {

        if (!loginMessage) return;

        loginMessage.textContent =
            message;

        loginMessage.className =
            success
                ? "auth-message message-success"
                : "auth-message message-error";

    }


    function showRegisterMessage(
        message,
        success = false
    ) {

        if (!registerMessage) return;

        registerMessage.textContent =
            message;

        registerMessage.className =
            success
                ? "auth-message message-success"
                : "auth-message message-error";

    }


    // ======================================================
    // BUTTON EVENTS
    // ======================================================

    if (loginButton) {

        loginButton.addEventListener(
            "click",
            openLogin
        );

    }


    if (closeAuth) {

        closeAuth.addEventListener(
            "click",
            closeAuthModal
        );

    }


    if (showRegister) {

        showRegister.addEventListener(
            "click",
            showRegisterForm
        );

    }


    if (showLogin) {

        showLogin.addEventListener(
            "click",
            showLoginForm
        );

    }


    if (backToRegister) {

        backToRegister.addEventListener(
            "click",
            () => {

                sessionStorage.removeItem(
                    "risx_verification_email"
                );

                showRegisterForm();

            }
        );

    }


    if (authModal) {

        authModal.addEventListener(
            "click",
            event => {

                if (
                    event.target === authModal
                ) {

                    closeAuthModal();

                }

            }
        );

    }


    // ======================================================
    // REGISTER
    // ======================================================

    if (registerForm) {

        registerForm.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const name =
                    document
                        .getElementById(
                            "registerName"
                        )
                        ?.value
                        .trim();

                const email =
                    document
                        .getElementById(
                            "registerEmail"
                        )
                        ?.value
                        .trim()
                        .toLowerCase();

                const password =
                    document
                        .getElementById(
                            "registerPassword"
                        )
                        ?.value;


                if (
                    !name ||
                    !email ||
                    !password
                ) {

                    showRegisterMessage(
                        "Please fill all fields."
                    );

                    return;
                }


                const submitButton =
                    document.getElementById(
                        "registerSubmit"
                    );


                if (submitButton) {

                    submitButton.disabled =
                        true;

                    submitButton.textContent =
                        "Creating...";

                }


                try {

                    const response =
                        await fetch(
                            `${API_BASE}/auth/register`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        name,
                                        email,
                                        password
                                    })
                            }
                        );


                    const data =
                        await response.json();


                    if (!response.ok) {

                        showRegisterMessage(
                            data.message ||
                            "Registration failed."
                        );

                        return;
                    }


                    registerForm.reset();


                    showOTPForm(
                        data.email ||
                        email
                    );


                } catch (error) {

                    console.error(
                        "Register error:",
                        error
                    );

                    showRegisterMessage(
                        "Cannot connect to RISX backend. Make sure the server is running on port 5000."
                    );

                } finally {

                    if (submitButton) {

                        submitButton.disabled =
                            false;

                        submitButton.textContent =
                            "Create Account";

                    }

                }

            }
        );

    }


    // ======================================================
    // VERIFY OTP
    // ======================================================

    if (otpForm) {

        otpForm.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const email =
                    sessionStorage.getItem(
                        "risx_verification_email"
                    );

                const otp =
                    otpInput?.value.trim();


                if (!email) {

                    if (otpMessage) {

                        otpMessage.textContent =
                            "Verification session expired. Please register again.";

                        otpMessage.className =
                            "auth-message message-error";

                    }

                    return;
                }


                if (
                    !otp ||
                    !/^\d{6}$/.test(otp)
                ) {

                    if (otpMessage) {

                        otpMessage.textContent =
                            "Please enter a valid 6-digit OTP.";

                        otpMessage.className =
                            "auth-message message-error";

                    }

                    return;
                }


                if (verifyOtpButton) {

                    verifyOtpButton.disabled =
                        true;

                    verifyOtpButton.textContent =
                        "Verifying...";

                }


                try {

                    const response =
                        await fetch(
                            `${API_BASE}/auth/verify-otp`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        email,
                                        otp
                                    })
                            }
                        );


                    const data =
                        await response.json();


                    if (!response.ok) {

                        if (otpMessage) {

                            otpMessage.textContent =
                                data.message ||
                                "Invalid OTP.";

                            otpMessage.className =
                                "auth-message message-error";

                        }

                        return;
                    }


                    if (
                        !data.token ||
                        !data.user
                    ) {

                        throw new Error(
                            "Invalid authentication response from server."
                        );

                    }


                    saveAuth(
                        data.token,
                        data.user
                    );

                    currentUser =
                        data.user;


                    sessionStorage.removeItem(
                        "risx_verification_email"
                    );


                    updateNavbar();

                    closeAuthModal();

                    loadOrders();


                    showToast(
                        `Welcome to RISX Portal, ${currentUser.name}!`
                    );


                } catch (error) {

                    console.error(
                        "OTP verification error:",
                        error
                    );

                    if (otpMessage) {

                        otpMessage.textContent =
                            error.message ||
                            "Cannot connect to RISX backend.";

                        otpMessage.className =
                            "auth-message message-error";

                    }

                } finally {

                    if (verifyOtpButton) {

                        verifyOtpButton.disabled =
                            false;

                        verifyOtpButton.textContent =
                            "Verify Email";

                    }

                }

            }
        );

    }


    // ======================================================
    // RESEND OTP
    // ======================================================

    if (resendOtpButton) {

        resendOtpButton.addEventListener(
            "click",
            async () => {

                const email =
                    sessionStorage.getItem(
                        "risx_verification_email"
                    );


                if (!email) {

                    if (otpMessage) {

                        otpMessage.textContent =
                            "Email not found. Please register again.";

                        otpMessage.className =
                            "auth-message message-error";

                    }

                    return;
                }


                resendOtpButton.disabled =
                    true;

                resendOtpButton.textContent =
                    "Sending...";


                try {

                    const response =
                        await fetch(
                            `${API_BASE}/auth/resend-otp`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        email
                                    })
                            }
                        );


                    const data =
                        await response.json();


                    if (!response.ok) {

                        throw new Error(
                            data.message ||
                            "Failed to resend OTP."
                        );

                    }


                    if (otpMessage) {

                        otpMessage.textContent =
                            "A new OTP has been sent to your email.";

                        otpMessage.className =
                            "auth-message message-success";

                    }


                    if (otpInput) {

                        otpInput.value = "";

                        otpInput.focus();

                    }


                } catch (error) {

                    console.error(
                        "Resend OTP error:",
                        error
                    );

                    if (otpMessage) {

                        otpMessage.textContent =
                            error.message ||
                            "Failed to resend OTP.";

                        otpMessage.className =
                            "auth-message message-error";

                    }

                } finally {

                    resendOtpButton.disabled =
                        false;

                    resendOtpButton.textContent =
                        "Resend OTP";

                }

            }
        );

    }


    // ======================================================
    // OTP INPUT
    // ======================================================

    if (otpInput) {

        otpInput.addEventListener(
            "input",
            () => {

                otpInput.value =
                    otpInput.value
                        .replace(/\D/g, "")
                        .slice(0, 6);

            }
        );

    }


    // ======================================================
    // LOGIN
    // ======================================================

    if (loginForm) {

        loginForm.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const email =
                    document
                        .getElementById(
                            "loginEmail"
                        )
                        ?.value
                        .trim()
                        .toLowerCase();

                const password =
                    document
                        .getElementById(
                            "loginPassword"
                        )
                        ?.value;


                if (!email || !password) {

                    showLoginMessage(
                        "Please enter email and password."
                    );

                    return;
                }


                const submitButton =
                    document.getElementById(
                        "loginSubmit"
                    );


                if (submitButton) {

                    submitButton.disabled =
                        true;

                    submitButton.textContent =
                        "Logging in...";

                }


                try {

                    const response =
                        await fetch(
                            `${API_BASE}/auth/login`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        email,
                                        password
                                    })
                            }
                        );


                    const data =
                        await response.json();


                    if (!response.ok) {

                        if (
                            data.requiresVerification
                        ) {

                            showOTPForm(
                                data.email ||
                                email
                            );

                            return;
                        }


                        showLoginMessage(
                            data.message ||
                            "Login failed."
                        );

                        return;
                    }


                    if (
                        !data.token ||
                        !data.user
                    ) {

                        throw new Error(
                            "Invalid login response from server."
                        );

                    }


                    saveAuth(
                        data.token,
                        data.user
                    );

                    currentUser =
                        data.user;


                    updateNavbar();

                    closeAuthModal();

                    loginForm.reset();

                    loadOrders();


                    showToast(
                        `Welcome back, ${currentUser.name}!`
                    );


                } catch (error) {

                    console.error(
                        "Login error:",
                        error
                    );

                    showLoginMessage(
                        "Cannot connect to RISX backend. Make sure the server is running on port 5000."
                    );

                } finally {

                    if (submitButton) {

                        submitButton.disabled =
                            false;

                        submitButton.textContent =
                            "Login";

                    }

                }

            }
        );

    }


    // ======================================================
    // LOGOUT
    // ======================================================

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            () => {

                clearAuth();

                updateNavbar();

                if (ordersContainer) {

                    ordersContainer.innerHTML = `
                        <div class="glass empty-orders">
                            <p>
                                Please login to view your orders.
                            </p>
                        </div>
                    `;

                }

                showToast(
                    "You have been logged out."
                );

            }
        );

    }


    // ======================================================
    // SERVICES
    // ======================================================

    async function loadServices() {

        if (!servicesGrid) return;


        try {

            const response =
                await fetch(
                    `${API_BASE}/services`
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Failed to load services."
                );

            }


            const services =
                data.services || [];


            if (services.length === 0) {

                servicesGrid.innerHTML = `
                    <div class="glass loading-services">
                        No services available right now.
                    </div>
                `;

                return;
            }


            servicesGrid.innerHTML = "";


            services.forEach(service => {

                const card =
                    document.createElement(
                        "div"
                    );

                card.className =
                    "card";


                const price =
                    Number(
                        service.price || 0
                    );


                card.innerHTML = `

                    <div>

                        <div class="card-title">
                            ${escapeHTML(
                                service.name
                            )}
                        </div>

                        <div class="card-description">
                            ${escapeHTML(
                                service.description ||
                                "Professional RISX service."
                            )}
                        </div>

                    </div>

                    <div class="card-bottom">

                        <div class="service-price">
                            ₹${price.toFixed(2)}
                        </div>

                        <button
                            class="order-btn"
                            type="button"
                        >
                            Order
                        </button>

                    </div>
                `;


                const orderButton =
                    card.querySelector(
                        ".order-btn"
                    );


               if (orderButton) {

    orderButton.addEventListener(
        "click",
        () => {

            const serviceName =
                String(
                    service.name || ""
                ).toLowerCase();

            const isInstagramRecovery =
                serviceName.includes("instagram") &&
                (
                    serviceName.includes("recover") ||
                    serviceName.includes("recovery")
                );

            if (isInstagramRecovery) {

                openRecoveryModal(service);

            } else {

                openOrderModal(service);

            }

        }
    );

}

                servicesGrid.appendChild(
                    card
                );

            });


        } catch (error) {

            console.error(
                "Services error:",
                error
            );

            servicesGrid.innerHTML = `
                <div class="glass loading-services">
                    Unable to load services.
                    <br>
                    <small>
                        Make sure RISX backend is running.
                    </small>
                </div>
            `;

        }

    }


    // ======================================================
    // ORDER MODAL
    // ======================================================

    function openOrderModal(service) {

    if (!currentUser) {

        openLogin();

        showLoginMessage(
            "Please login first to place an order."
        );

        return;
    }

    selectedService = service;

    /*
     * Instagram recovery requires additional
     * customer details before payment.
     */
    const serviceName =
        String(service.name || "").toLowerCase();

    if (
        serviceName.includes("instagram") &&
        (
            serviceName.includes("recover") ||
            serviceName.includes("recovery")
        )
    ) {

        openServiceDetailsModal();

        return;
    }

    // Normal services continue with the existing order modal.

    if (orderServiceName) {

        orderServiceName.textContent =
            service.name;

    }

    if (orderServicePrice) {

        orderServicePrice.textContent =
            `₹${Number(
                service.price
            ).toFixed(2)}`;

    }

    if (orderQuantity) {

        orderQuantity.value = "1";

    }

    updateOrderTotal();

    if (orderMessage) {

        orderMessage.textContent = "";

        orderMessage.className =
            "auth-message";

    }

    if (orderModal) {

        orderModal.classList.add("active");

        orderModal.style.display = "flex";

    }

}
    // ======================================================
    // CREATE ORDER + RAZORPAY PAYMENT
    // ======================================================

    if (confirmOrder) {

        confirmOrder.addEventListener(
            "click",
            async () => {

                if (!currentUser) {

                    openLogin();

                    return;
                }


                if (!selectedService) {

                    showToast(
                        "Please select a service."
                    );

                    return;
                }


                const token =
                    getToken();


                if (!token) {

                    clearAuth();

                    updateNavbar();

                    if (orderModal) {

                        orderModal.style.display =
                            "none";

                    }

                    openLogin();

                    showLoginMessage(
                        "Your session expired. Please login again."
                    );

                    return;
                }


                const quantity =
                    Number(
                        orderQuantity?.value
                    );


                if (
                    !Number.isInteger(quantity) ||
                    quantity < 1
                ) {

                    if (orderMessage) {

                        orderMessage.textContent =
                            "Please enter a valid quantity.";

                        orderMessage.className =
                            "auth-message message-error";

                    }

                    return;
                }


                if (
                    typeof window.Razorpay !==
                    "function"
                ) {

                    if (orderMessage) {

                        orderMessage.textContent =
                            "Razorpay Checkout failed to load. Please refresh the page.";

                        orderMessage.className =
                            "auth-message message-error";

                    }

                    return;
                }


                confirmOrder.disabled =
                    true;

                confirmOrder.textContent =
                    "Creating Order...";


                try {

                    // ==============================================
                    // STEP 1
                    // CREATE RISX ORDER
                    // ==============================================

                    const orderResponse =
                        await fetch(
                            `${API_BASE}/orders`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json",

                                    "Authorization":
                                        `Bearer ${token}`
                                },

                                body:
    JSON.stringify({
        serviceId:
            selectedService.id,

        quantity,

        customerDetails:
            serviceDetails
    })
                            }
                        );


                    const orderData =
                        await orderResponse.json();


                    if (
                        orderResponse.status === 401 ||
                        orderResponse.status === 403
                    ) {

                        clearAuth();

                        updateNavbar();

                        if (orderModal) {

                            orderModal.style.display =
                                "none";

                        }

                        openLogin();

                        showLoginMessage(
                            "Your session expired. Please login again."
                        );

                        return;
                    }


                    if (!orderResponse.ok) {

                        throw new Error(
                            orderData.message ||
                            "Failed to create order."
                        );

                    }


                    const risxOrder =
                        orderData.order ||
                        orderData;


                    const risxOrderId =
                        risxOrder.id;


                    if (!risxOrderId) {

                        throw new Error(
                            "Backend did not return an order ID."
                        );

                    }


                    // ==============================================
                    // STEP 2
                    // CREATE RAZORPAY ORDER
                    // ==============================================

                    confirmOrder.textContent =
                        "Opening Payment...";


                    const paymentResponse =
                        await fetch(
                            `${API_BASE}/payment/create-order`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json",

                                    "Authorization":
                                        `Bearer ${token}`
                                },

                                body:
                                    JSON.stringify({
                                        orderId:
                                            risxOrderId
                                    })
                            }
                        );


                    const paymentData =
                        await paymentResponse.json();


                    if (
                        paymentResponse.status === 401 ||
                        paymentResponse.status === 403
                    ) {

                        clearAuth();

                        updateNavbar();

                        if (orderModal) {

                            orderModal.style.display =
                                "none";

                        }

                        openLogin();

                        showLoginMessage(
                            "Your session expired. Please login again."
                        );

                        return;
                    }


                    if (!paymentResponse.ok) {

                        throw new Error(
                            paymentData.message ||
                            "Failed to create payment."
                        );

                    }


                    if (
                        !paymentData.razorpayOrderId ||
                        !paymentData.keyId
                    ) {

                        throw new Error(
                            "Invalid Razorpay response from server."
                        );

                    }


                    // ==============================================
                    // STEP 3
                    // RAZORPAY CHECKOUT
                    // ==============================================

                    const options = {

                        key:
                            paymentData.keyId,

                        amount:
                            paymentData.amount,

                        currency:
                            paymentData.currency ||
                            "INR",

                        name:
                            "RISX Portal",

                        description:
                            selectedService.name,

                        order_id:
                            paymentData.razorpayOrderId,

                        prefill: {

                            name:
                                currentUser.name ||
                                "",

                            email:
                                currentUser.email ||
                                ""

                        },

                        notes: {

                            risxOrderId:
                                String(
                                    risxOrderId
                                )

                        },

                        theme: {

                            color:
                                "#00e5ff"

                        },


                        // ==========================================
                        // PAYMENT SUCCESS
                        // ==========================================

                        handler:
                            async function (
                                paymentResponse
                            ) {

                                try {

                                    showToast(
                                        "Payment received. Verifying..."
                                    );


                                    const verifyResponse =
                                        await fetch(
                                            `${API_BASE}/payment/verify`,
                                            {
                                                method:
                                                    "POST",

                                                headers: {

                                                    "Content-Type":
                                                        "application/json",

                                                    "Authorization":
                                                        `Bearer ${token}`

                                                },

                                                body:
                                                    JSON.stringify({

                                                        razorpay_order_id:
                                                            paymentResponse.razorpay_order_id,

                                                        razorpay_payment_id:
                                                            paymentResponse.razorpay_payment_id,

                                                        razorpay_signature:
                                                            paymentResponse.razorpay_signature

                                                    })

                                            }
                                        );


                                    const verifyData =
                                        await verifyResponse.json();


                                    if (
                                        !verifyResponse.ok
                                    ) {

                                        throw new Error(
                                            verifyData.message ||
                                            "Payment verification failed."
                                        );

                                    }


                                    showToast(
                                        "Payment successful! Order confirmed."
                                    );


                                    if (orderModal) {

                                        orderModal.classList.remove(
                                            "active"
                                        );

                                        orderModal.style.display =
                                            "none";

                                    }


                                    selectedService =
                                        null;


                                    if (orderQuantity) {
                                        orderQuantity.value =
                                            "1";
                                    }


                                    loadOrders();


                                    if (ordersSection) {

                                        ordersSection.scrollIntoView({
                                            behavior:
                                                "smooth"
                                        });

                                    }


                                } catch (error) {

                                    console.error(
                                        "Payment verification error:",
                                        error
                                    );


                                    if (orderMessage) {

                                        orderMessage.textContent =
                                            error.message ||
                                            "Payment verification failed.";

                                        orderMessage.className =
                                            "auth-message message-error";

                                    }

                                } finally {

                                    confirmOrder.disabled =
                                        false;

                                    confirmOrder.textContent =
                                        "Place Order";

                                }

                            },


                        // ==========================================
                        // CHECKOUT CLOSED
                        // ==========================================

                        modal: {

                            ondismiss:
                                function () {

                                    confirmOrder.disabled =
                                        false;

                                    confirmOrder.textContent =
                                        "Place Order";

                                    showToast(
                                        "Payment window closed."
                                    );

                                }

                        }

                    };


                    const checkout =
                        new window.Razorpay(
                            options
                        );


                    checkout.on(
                        "payment.failed",
                        function (
                            response
                        ) {

                            console.error(
                                "Razorpay payment failed:",
                                response.error
                            );


                            if (orderMessage) {

                                orderMessage.textContent =
                                    response.error?.description ||
                                    "Payment failed. Please try again.";

                                orderMessage.className =
                                    "auth-message message-error";

                            }


                            confirmOrder.disabled =
                                false;

                            confirmOrder.textContent =
                                "Place Order";

                        }
                    );


                    checkout.open();


                } catch (error) {

                    console.error(
                        "Create/payment error:",
                        error
                    );


                    if (orderMessage) {

                        orderMessage.textContent =
                            error.message ||
                            "Unable to start payment.";

                        orderMessage.className =
                            "auth-message message-error";

                    }


                    confirmOrder.disabled =
                        false;

                    confirmOrder.textContent =
                        "Place Order";

                }

            }
        );

    }


    // ======================================================
    // LOAD ORDERS
    // ======================================================

    async function loadOrders() {

        if (!ordersContainer) return;


        const token =
            getToken();


        if (!token) {

            ordersContainer.innerHTML = `
                <div class="glass empty-orders">
                    <p>
                        Please login to view your orders.
                    </p>
                </div>
            `;

            return;
        }


        ordersContainer.innerHTML = `
            <div class="glass empty-orders">
                <p>
                    Loading your orders...
                </p>
            </div>
        `;


        try {

            const response =
                await fetch(
                    `${API_BASE}/orders/my`,
                    {
                        method: "GET",

                        headers: {
                            "Authorization":
                                `Bearer ${token}`
                        }
                    }
                );


            const data =
                await response.json();


            if (
                response.status === 401 ||
                response.status === 403
            ) {

                clearAuth();

                updateNavbar();

                ordersContainer.innerHTML = `
                    <div class="glass empty-orders">
                        <p>
                            Your session expired.
                            Please login again.
                        </p>
                    </div>
                `;

                return;
            }


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Failed to fetch orders."
                );

            }


            renderOrders(
                data.orders || []
            );


        } catch (error) {

            console.error(
                "Load orders error:",
                error
            );

            ordersContainer.innerHTML = `
                <div class="glass empty-orders">
                    <p>
                        Unable to load your orders.
                    </p>
                </div>
            `;

        }

    }


    // ======================================================
    // RENDER ORDERS
    // ======================================================

    function renderOrders(orders) {

        if (!ordersContainer) return;


        if (!orders.length) {

            ordersContainer.innerHTML = `
                <div class="glass empty-orders">

                    <i
                        class="fas fa-box-open"
                        style="
                            font-size:40px;
                            margin-bottom:15px;
                        "
                    ></i>

                    <p>
                        You haven't placed any orders yet.
                    </p>

                </div>
            `;

            return;
        }


        ordersContainer.innerHTML = "";


        orders.forEach(order => {

            const card =
                document.createElement(
                    "div"
                );

            card.className =
                "order-card";


            const rawStatus =
                String(
                    order.status ||
                    "PENDING"
                );


            const status =
                rawStatus.toLowerCase();


            const serviceName =
                order.service?.name ||
                "Unknown Service";


            const quantity =
                order.quantity || 1;


            const total =
                Number(
                    order.totalAmount || 0
                );


            const createdAt =
                order.createdAt
                    ? new Date(
                        order.createdAt
                    ).toLocaleString(
                        "en-IN"
                    )
                    : "Unknown";


            const paymentStatus =
                order.payment?.status ||
                "PENDING";


            card.innerHTML = `

                <div class="order-header">

                    <div>

                        <div class="order-number">
                            ${escapeHTML(
                                order.orderNumber ||
                                `Order #${order.id}`
                            )}
                        </div>

                        <div class="order-date">
                            ${escapeHTML(
                                createdAt
                            )}
                        </div>

                    </div>

                    <span
                        class="status status-${escapeHTML(
                            status
                        )}"
                    >
                        ${escapeHTML(
                            rawStatus
                        )}
                    </span>

                </div>


                <div class="order-info">

                    <div>

                        <small>
                            Service
                        </small>

                        <strong>
                            ${escapeHTML(
                                serviceName
                            )}
                        </strong>

                    </div>


                    <div>

                        <small>
                            Quantity
                        </small>

                        <strong>
                            ${escapeHTML(
                                String(quantity)
                            )}
                        </strong>

                    </div>


                    <div>

                        <small>
                            Payment
                        </small>

                        <strong>
                            ${escapeHTML(
                                paymentStatus
                            )}
                        </strong>

                    </div>

                </div>


                <div class="order-footer">

                    <div class="order-total">
                        ₹${total.toFixed(2)}
                    </div>

                    <div>
                        ${escapeHTML(
                            rawStatus
                        )}
                    </div>

                </div>
            `;


            ordersContainer.appendChild(
                card
            );

        });

    }


    // ======================================================
    // REFRESH ORDERS
    // ======================================================

    if (refreshOrders) {

        refreshOrders.addEventListener(
            "click",
            loadOrders
        );

    }


    // ======================================================
    // DASHBOARD ORDERS
    // ======================================================

    if (dashboardOrdersButton) {

        dashboardOrdersButton.addEventListener(
            "click",
            () => {

                if (!currentUser) {

                    openLogin();

                    return;
                }


                if (ordersSection) {

                    ordersSection.style.display =
                        "block";

                    ordersSection.scrollIntoView({
                        behavior:
                            "smooth"
                    });

                }


                loadOrders();

            }
        );

    }


    // ======================================================
    // ESCAPE HTML
    // ======================================================

    function escapeHTML(value) {

        const div =
            document.createElement(
                "div"
            );

        div.textContent =
            String(
                value ?? ""
            );

        return div.innerHTML;

    }


    // ======================================================
    // TOAST
    // ======================================================

    function showToast(message) {

        const oldToast =
            document.getElementById(
                "risxToast"
            );


        if (oldToast) {
            oldToast.remove();
        }


        const toast =
            document.createElement(
                "div"
            );


        toast.id =
            "risxToast";

        toast.textContent =
            message;


        Object.assign(
            toast.style,
            {
                position: "fixed",
                bottom: "30px",
                left: "50%",
                transform:
                    "translateX(-50%) translateY(20px)",
                padding: "14px 22px",
                borderRadius: "50px",
                background:
                    "linear-gradient(135deg,#00e5ff,#8b5cf6)",
                color: "#fff",
                fontWeight: "600",
                fontSize: "14px",
                zIndex: "1000000",
                boxShadow:
                    "0 0 30px rgba(0,229,255,.35)",
                opacity: "0",
                transition: ".3s"
            }
        );


        document.body.appendChild(
            toast
        );


        requestAnimationFrame(() => {

            toast.style.opacity =
                "1";

            toast.style.transform =
                "translateX(-50%) translateY(0)";

        });


        setTimeout(() => {

            toast.style.opacity =
                "0";

            toast.style.transform =
                "translateX(-50%) translateY(20px)";


            setTimeout(() => {

                toast.remove();

            }, 300);

        }, 2500);

    }


    // ======================================================
    // RESTORE SESSION
    // ======================================================

    async function restoreSession() {

        const token =
            getToken();

        const storedUser =
            getStoredUser();


        if (!token || !storedUser) {

            currentUser =
                null;

            updateNavbar();

            return;
        }


        currentUser =
            storedUser;

        updateNavbar();

        loadOrders();


        try {

            const response =
                await fetch(
                    `${API_BASE}/auth/me`,
                    {
                        method: "GET",

                        headers: {
                            "Authorization":
                                `Bearer ${token}`
                        }
                    }
                );


            if (
                response.status === 401 ||
                response.status === 403
            ) {

                clearAuth();

                updateNavbar();

                return;
            }


            if (!response.ok) {

                console.warn(
                    "Could not verify session."
                );

                return;
            }


            const data =
                await response.json();


            if (data.user) {

                currentUser =
                    data.user;

                localStorage.setItem(
                    "risx_user",
                    JSON.stringify(
                        data.user
                    )
                );

                updateNavbar();

            }


        } catch (error) {

            console.error(
                "Session restore error:",
                error
            );

        }

    }


    // ======================================================
    // INITIALIZE
    // ======================================================

    updateNavbar();

    loadServices();

    restoreSession();


    console.log(
        "%cRISX GTI",
        "color:#00E5FF;font-size:24px;font-weight:bold;"
    );

    console.log(
        "%cFrontend initialized",
        "color:#8B5CF6;font-size:14px;"
    );

});

if (serviceDetailsForm) {

    serviceDetailsForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();

            const name =
                recoveryName?.value.trim();

            const mobile =
                recoveryMobile?.value.trim();

            const username =
                recoveryUsername?.value
                    .trim()
                    .replace(/^@/, "");

            const email =
                recoveryEmail?.value
                    .trim()
                    .toLowerCase();


            if (!name || !mobile || !username || !email) {

                if (serviceDetailsMessage) {

                    serviceDetailsMessage.textContent =
                        "Please fill all fields.";

                    serviceDetailsMessage.className =
                        "auth-message message-error";

                }

                return;
            }


            if (mobile.length < 10) {

                if (serviceDetailsMessage) {

                    serviceDetailsMessage.textContent =
                        "Please enter a valid mobile number.";

                    serviceDetailsMessage.className =
                        "auth-message message-error";

                }

                return;
            }


            serviceDetails = {

                name,

                mobile,

                instagramUsername:
                    `@${username}`,

                email

            };


            closeServiceDetailsModal();


            // Open the existing payment/order modal

            if (orderServiceName) {

                orderServiceName.textContent =
                    selectedService.name;

            }


            if (orderServicePrice) {

                orderServicePrice.textContent =
                    `₹${Number(
                        selectedService.price
                    ).toFixed(2)}`;

            }


            if (orderQuantity) {

                orderQuantity.value = "1";

            }


            updateOrderTotal();


            if (orderMessage) {

                orderMessage.textContent =
                    "Details saved. Review your order and continue to payment.";

                orderMessage.className =
                    "auth-message message-success";

            }


            if (orderModal) {

                orderModal.classList.add("active");

                orderModal.style.display = "flex";

            }

        }
    );

}

// ==========================================================
// RISX GTI
// INSTAGRAM RECOVERY DETAILS + RAZORPAY PAYMENT
// ==========================================================

const RECOVERY_SERVICE_NAME =
    "Instagram Account Recovery";

let selectedRecoveryService = null;


// ==========================================================
// RECOVERY DOM
// ==========================================================

const recoveryDetailsModal =
    document.getElementById(
        "recoveryDetailsModal"
    );

const closeRecoveryDetails =
    document.getElementById(
        "closeRecoveryDetails"
    );

const recoveryDetailsForm =
    document.getElementById(
        "recoveryDetailsForm"
    );

const recoveryName =
    document.getElementById(
        "recoveryName"
    );

const recoveryMobile =
    document.getElementById(
        "recoveryMobile"
    );

const recoveryUsername =
    document.getElementById(
        "recoveryUsername"
    );

const recoveryEmail =
    document.getElementById(
        "recoveryEmail"
    );

const recoveryServiceName =
    document.getElementById(
        "recoveryServiceName"
    );

const recoveryServicePrice =
    document.getElementById(
        "recoveryServicePrice"
    );

const continueRecoveryPayment =
    document.getElementById(
        "continueRecoveryPayment"
    );

const recoveryDetailsMessage =
    document.getElementById(
        "recoveryDetailsMessage"
    );


// ==========================================================
// GET TOKEN
// ==========================================================

function getRecoveryToken() {

    return localStorage.getItem(
        "risx_token"
    );

}


// ==========================================================
// OPEN RECOVERY FORM
// ==========================================================

function openRecoveryDetailsModal(
    service
) {

    selectedRecoveryService =
        service;


    if (recoveryServiceName) {

        recoveryServiceName.textContent =
            service.name;

    }


    if (recoveryServicePrice) {

        recoveryServicePrice.textContent =
            `₹${service.price}`;

    }


    if (recoveryDetailsMessage) {

        recoveryDetailsMessage.textContent =
            "";

    }


    // Prefill logged-in user's details
    const storedUser =
        localStorage.getItem(
            "risx_user"
        );


    if (storedUser) {

        try {

            const user =
                JSON.parse(
                    storedUser
                );


            if (
                recoveryName &&
                !recoveryName.value
            ) {

                recoveryName.value =
                    user.name || "";

            }


            if (
                recoveryEmail &&
                !recoveryEmail.value
            ) {

                recoveryEmail.value =
                    user.email || "";

            }

        } catch (error) {

            console.error(
                "Unable to read stored user:",
                error
            );

        }

    }


    if (recoveryDetailsModal) {

        recoveryDetailsModal.classList.add(
            "active"
        );

    }

}


// ==========================================================
// CLOSE RECOVERY FORM
// ==========================================================

function closeRecoveryDetailsModal() {

    if (recoveryDetailsModal) {

        recoveryDetailsModal.classList.remove(
            "active"
        );

    }

}


// ==========================================================
// MESSAGE
// ==========================================================

function showRecoveryMessage(
    message,
    type = ""
) {

    if (!recoveryDetailsMessage) {
        return;
    }


    recoveryDetailsMessage.textContent =
        message;


    recoveryDetailsMessage.className =
        "auth-message";


    if (type) {

        recoveryDetailsMessage.classList.add(
            type
        );

    }

}


// ==========================================================
// FIND INSTAGRAM RECOVERY SERVICE
// ==========================================================

function isInstagramRecoveryService(
    service
) {

    if (!service) {
        return false;
    }


    const serviceName =
        String(
            service.name || ""
        )
            .trim()
            .toLowerCase();


    return (
        serviceName ===
        RECOVERY_SERVICE_NAME.toLowerCase()
    );

}


// ==========================================================
// HOOK INTO EXISTING SERVICE ORDER BUTTONS
// ==========================================================
//
// IMPORTANT:
//
// Your existing script should call this function whenever
// a customer clicks "Order" on a service.
//
// Example:
//
// handleServiceOrder(service);
//
// ==========================================================

function handleRecoveryOrNormalOrder(
    service
) {

    if (
        isInstagramRecoveryService(
            service
        )
    ) {

        openRecoveryDetailsModal(
            service
        );

        return true;

    }


    return false;

}


// ==========================================================
// CLOSE BUTTON
// ==========================================================

if (closeRecoveryDetails) {

    closeRecoveryDetails.addEventListener(
        "click",
        closeRecoveryDetailsModal
    );

}


// ==========================================================
// CLICK OUTSIDE MODAL
// ==========================================================

if (recoveryDetailsModal) {

    recoveryDetailsModal.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                recoveryDetailsModal
            ) {

                closeRecoveryDetailsModal();

            }

        }
    );

}


// ==========================================================
// SUBMIT DETAILS
// ==========================================================

if (recoveryDetailsForm) {

    recoveryDetailsForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            if (
                !selectedRecoveryService
            ) {

                showRecoveryMessage(
                    "Please select a service."
                );

                return;

            }


            const token =
                getRecoveryToken();


            if (!token) {

                showRecoveryMessage(
                    "Please login before placing an order."
                );

                return;

            }


            const name =
                recoveryName.value.trim();

            const mobile =
                recoveryMobile.value.trim();

            const instagramUsername =
                recoveryUsername.value
                    .trim()
                    .replace(/^@/, "");

            const email =
                recoveryEmail.value
                    .trim()
                    .toLowerCase();


            // --------------------------------------------------
            // VALIDATION
            // --------------------------------------------------

            if (!name) {

                showRecoveryMessage(
                    "Please enter your name."
                );

                recoveryName.focus();

                return;

            }


            if (!/^[0-9+\-\s()]{10,15}$/.test(mobile)) {

                showRecoveryMessage(
                    "Please enter a valid mobile number."
                );

                recoveryMobile.focus();

                return;

            }


            if (
                !instagramUsername ||
                instagramUsername.length < 1
            ) {

                showRecoveryMessage(
                    "Please enter your Instagram username."
                );

                recoveryUsername.focus();

                return;

            }


            if (
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                    email
                )
            ) {

                showRecoveryMessage(
                    "Please enter a valid email address."
                );

                recoveryEmail.focus();

                return;

            }


            // --------------------------------------------------
            // DISABLE BUTTON
            // --------------------------------------------------

            continueRecoveryPayment.disabled =
                true;

            continueRecoveryPayment.textContent =
                "Creating Payment...";


            try {

                // ------------------------------------------------
                // CREATE DATABASE ORDER
                // ------------------------------------------------

                const response =
                    await fetch(
                        `${API_URL}/orders`,
                        {

                            method:
                                "POST",

                            headers: {

                                "Authorization":
                                    `Bearer ${token}`,

                                "Content-Type":
                                    "application/json"

                            },

                            body:
                                JSON.stringify({

                                    serviceId:
                                        selectedRecoveryService.id,

                                    quantity:
                                        1,

                                    customerDetails: {

                                        name,

                                        mobile,

                                        instagramUsername,

                                        email

                                    }

                                })

                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Failed to create order."
                    );

                }


                if (
                    !data.razorpay ||
                    !data.razorpay.orderId
                ) {

                    throw new Error(
                        "Payment order was not created."
                    );

                }


                // ------------------------------------------------
                // CLOSE DETAILS MODAL
                // ------------------------------------------------

                closeRecoveryDetailsModal();


                // ------------------------------------------------
                // OPEN RAZORPAY
                // ------------------------------------------------

                openRecoveryRazorpay(
                    data,
                    token
                );


            } catch (error) {

                console.error(
                    "Recovery order error:",
                    error
                );


                showRecoveryMessage(
                    error.message ||
                    "Unable to continue to payment."
                );


            } finally {

                continueRecoveryPayment.disabled =
                    false;

                continueRecoveryPayment.textContent =
                    "Continue to Payment";

            }

        }
    );

}


// ==========================================================
// RAZORPAY CHECKOUT
// ==========================================================

function openRecoveryRazorpay(
    data,
    token
) {

    if (
        typeof Razorpay ===
        "undefined"
    ) {

        alert(
            "Razorpay could not be loaded. Please refresh the page."
        );

        return;

    }


    const razorpayOptions = {

        key:
            RAZORPAY_KEY_ID,

        amount:
            data.razorpay.amount,

        currency:
            data.razorpay.currency,

        name:
            "RISX GTI",

        description:
            data.order.service.name,

        order_id:
            data.razorpay.orderId,


        prefill: {

            name:
                recoveryName?.value || "",

            email:
                recoveryEmail?.value || "",

            contact:
                recoveryMobile?.value || ""

        },


        theme: {

            color:
                "#00E5FF"

        },


        handler:
            async function (
                paymentResponse
            ) {

                await verifyRecoveryPayment(
                    paymentResponse,
                    data.order.id,
                    token
                );

            },


        modal: {

            ondismiss:
                function () {

                    console.log(
                        "Razorpay checkout closed."
                    );

                }

        }

    };


    const razorpay =
        new Razorpay(
            razorpayOptions
        );


    razorpay.on(
        "payment.failed",
        function (
            response
        ) {

            console.error(
                "Razorpay payment failed:",
                response
            );


            alert(
                "Payment failed. Please try again."
            );

        }
    );


    razorpay.open();

}


// ==========================================================
// VERIFY PAYMENT
// ==========================================================

async function verifyRecoveryPayment(
    paymentResponse,
    orderId,
    token
) {

    try {

        const response =
            await fetch(
                `${API_URL}/orders/payment/verify`,
                {

                    method:
                        "POST",

                    headers: {

                        "Authorization":
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            razorpay_order_id:
                                paymentResponse.razorpay_order_id,

                            razorpay_payment_id:
                                paymentResponse.razorpay_payment_id,

                            razorpay_signature:
                                paymentResponse.razorpay_signature,

                            orderId

                        })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Payment verification failed."
            );

        }


        alert(
            `Payment successful!\n\nOrder Number: ${data.orderNumber}`
        );


        // Refresh orders if your existing
        // script provides this function.
        if (
            typeof loadMyOrders ===
            "function"
        ) {

            loadMyOrders();

        }


        // Open normal orders section if available.
        const ordersSection =
            document.getElementById(
                "orders"
            );


        if (ordersSection) {

            ordersSection.style.display =
                "block";

        }


    } catch (error) {

        console.error(
            "Payment verification error:",
            error
        );


        alert(
            error.message ||
            "Payment verification failed."
        );

    }

}

// ==========================================================
// INSTAGRAM RECOVERY MODAL
// ==========================================================

let selectedRecoveryService = null;


// OPEN RECOVERY MODAL
function openRecoveryModal(service) {

    selectedRecoveryService = service;

    const modal =
        document.getElementById("recoveryModal");

    if (!modal) {

        console.error(
            "recoveryModal was not found in index.html"
        );

        return;
    }


    const serviceName =
        document.getElementById(
            "recoveryServiceName"
        );

    const servicePrice =
        document.getElementById(
            "recoveryServicePrice"
        );


    if (serviceName) {

        serviceName.textContent =
            service.name ||
            "Instagram Account Recovery";

    }


    if (servicePrice) {

        servicePrice.textContent =
            `₹${Number(
                service.price || 0
            ).toFixed(2)}`;

    }


    modal.classList.add("active");

    document.body.classList.add(
        "modal-open"
    );

}


// CLOSE RECOVERY MODAL
function closeRecoveryModal() {

    const modal =
        document.getElementById(
            "recoveryModal"
        );


    if (modal) {

        modal.classList.remove(
            "active"
        );

    }


    document.body.classList.remove(
        "modal-open"
    );


    selectedRecoveryService = null;

}

const closeRecoveryDetails =
    document.getElementById(
        "closeRecoveryDetails"
    );

if (closeRecoveryDetails) {

    closeRecoveryDetails.addEventListener(
        "click",
        closeRecoveryModal
    );

}

const recoveryModal =
    document.getElementById(
        "recoveryModal"
    );

if (recoveryModal) {

    recoveryModal.addEventListener(
        "click",
        (event) => {

            if (
                event.target ===
                recoveryModal
            ) {
                closeRecoveryModal();
            }

        }
    );

}

/* ==========================================================
   RISX GTI - script.js
========================================================== */

// Loading Screen
window.addEventListener("load", () => {
    const loader = document.getElementById("loader");

    setTimeout(() => {
        loader.style.opacity = "0";
        loader.style.visibility = "hidden";
    }, 1200);
});

// Scroll Progress Bar
const progressBar = document.getElementById("progressBar");

window.addEventListener("scroll", () => {

    const totalHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

    const progress =
        (window.scrollY / totalHeight) * 100;

    progressBar.style.width = progress + "%";
});

// Fade Animation
const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("show");

        }

    });

}, {

    threshold: 0.2

});

document.querySelectorAll(".section,.card,.glass,.step,.stats div")
.forEach(el => {

    el.classList.add("fade");

    observer.observe(el);

});

// Floating Particles
const particles = document.getElementById("particles");

for (let i = 0; i < 60; i++) {

    const particle = document.createElement("span");

    particle.style.left = Math.random() * 100 + "%";

    particle.style.animationDuration =
        (10 + Math.random() * 15) + "s";

    particle.style.animationDelay =
        Math.random() * 10 + "s";

    particle.style.opacity =
        Math.random();

    particle.style.width =
        particle.style.height =
        (2 + Math.random() * 4) + "px";

    particles.appendChild(particle);

}

// Counter Animation
const counters = document.querySelectorAll(".stats h2");

const animateCounter = (counter) => {

    const text = counter.innerText;

    const target = parseInt(text);

    if (isNaN(target)) return;

    let count = 0;

    const speed = target / 80;

    const update = () => {

        if (count < target) {

            count += speed;

            counter.innerText = Math.floor(count) + "+";

            requestAnimationFrame(update);

        } else {

            counter.innerText = text;

        }

    };

    update();

};

const counterObserver = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            animateCounter(
                entry.target
            );

            counterObserver.unobserve(entry.target);

        }

    });

}, {

    threshold: 0.5

});

counters.forEach(counter => {

    counterObserver.observe(counter);

});

// Navbar Background
window.addEventListener("scroll", () => {

    const nav = document.querySelector(".navbar");

    if (window.scrollY > 50) {

        nav.style.background =
            "rgba(8,15,35,.85)";

        nav.style.backdropFilter =
            "blur(25px)";

    } else {

        nav.style.background =
            "rgba(255,255,255,.05)";

    }

});

// Card Hover Glow
document.querySelectorAll(".card").forEach(card => {

    card.addEventListener("mousemove", e => {

        const rect = card.getBoundingClientRect();

        const x = e.clientX - rect.left;

        const y = e.clientY - rect.top;

        card.style.background =
            `radial-gradient(circle at ${x}px ${y}px,
            rgba(0,229,255,.18),
            rgba(255,255,255,.05))`;

    });

    card.addEventListener("mouseleave", () => {

        card.style.background =
            "rgba(255,255,255,.05)";

    });

});

// Mouse Glow Effect
const glow = document.createElement("div");

glow.style.position = "fixed";
glow.style.width = "250px";
glow.style.height = "250px";
glow.style.borderRadius = "50%";
glow.style.pointerEvents = "none";
glow.style.background =
"radial-gradient(circle, rgba(0,229,255,.15), transparent 70%)";
glow.style.filter = "blur(30px)";
glow.style.zIndex = "-1";

document.body.appendChild(glow);

document.addEventListener("mousemove", (e) => {

    glow.style.left = (e.clientX - 125) + "px";
    glow.style.top = (e.clientY - 125) + "px";

});

// Smooth Scroll for Navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", function(e) {

        e.preventDefault();

        const target = document.querySelector(
            this.getAttribute("href")
        );

        if (target) {

            target.scrollIntoView({

                behavior: "smooth"

            });

        }

    });

});

console.log(
"%cRISX GTI",
"color:#00E5FF;font-size:28px;font-weight:bold;"
);

console.log(
"%cSecure • Recover • Grow",
"color:#8B5CF6;font-size:16px;"
);
=======
// ============================================================
// RISX GTI PORTAL - FRONTEND SCRIPT
// ============================================================

const API_BASE = "https://risxportal-backend.onrender.com/api";

let currentUser = null;
let selectedService = null;
let serviceDetails = null;


// ============================================================
// DOM READY
// ============================================================

document.addEventListener("DOMContentLoaded", () => {

    // ========================================================
    // DOM ELEMENTS
    // ========================================================

    const loader = document.getElementById("loader");
    const progressBar = document.getElementById("progressBar");
    const particles = document.getElementById("particles");

    // Navbar
    const loginButton = document.getElementById("loginButton");
    const userArea = document.getElementById("userArea");
    const navUserName = document.getElementById("navUserName");
    const logoutButton = document.getElementById("logoutButton");

    const ordersNav = document.getElementById("ordersNav");
    const ordersSection = document.getElementById("orders");

    // Dashboard
    const dashboard = document.getElementById("dashboard");
    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileRole = document.getElementById("profileRole");
    const dashboardOrdersButton =
        document.getElementById("dashboardOrdersButton");

    // Auth
    const authModal = document.getElementById("authModal");
    const closeAuth = document.getElementById("closeAuth");

    const loginFormContainer =
        document.getElementById("loginFormContainer");

    const registerFormContainer =
        document.getElementById("registerFormContainer");

    const otpFormContainer =
        document.getElementById("otpFormContainer");

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const otpForm = document.getElementById("otpForm");

    const showRegister =
        document.getElementById("showRegister");

    const showLogin =
        document.getElementById("showLogin");

    const backToRegister =
        document.getElementById("backToRegister");

    const loginMessage =
        document.getElementById("loginMessage");

    const registerMessage =
        document.getElementById("registerMessage");

    const otpMessage =
        document.getElementById("otpMessage");

    const otpInput =
        document.getElementById("otpInput");

    const otpEmailDisplay =
        document.getElementById("otpEmailDisplay");

    const verifyOtpButton =
        document.getElementById("verifyOtpButton");

    const resendOtpButton =
        document.getElementById("resendOtpButton");

    // Services
    const servicesGrid =
        document.getElementById("servicesGrid");

    // Orders
    const ordersContainer =
        document.getElementById("ordersContainer");

    const refreshOrders =
        document.getElementById("refreshOrders");

    // Normal order modal
    const orderModal =
        document.getElementById("orderModal");

    const closeOrder =
        document.getElementById("closeOrder");

    const orderServiceName =
        document.getElementById("orderServiceName");

    const orderServicePrice =
        document.getElementById("orderServicePrice");

    const orderQuantity =
        document.getElementById("orderQuantity");

    const orderTotal =
        document.getElementById("orderTotal");

    const confirmOrder =
        document.getElementById("confirmOrder");

    const orderMessage =
        document.getElementById("orderMessage");

    // Instagram recovery modal
    const recoveryDetailsModal =
        document.getElementById("recoveryDetailsModal");

    const closeRecoveryDetails =
        document.getElementById("closeRecoveryDetails");

    const recoveryDetailsForm =
        document.getElementById("recoveryDetailsForm");

    const recoveryDetailsMessage =
        document.getElementById("recoveryDetailsMessage");

    const recoveryName =
        document.getElementById("recoveryName");

    const recoveryMobile =
        document.getElementById("recoveryMobile");

    const recoveryUsername =
        document.getElementById("recoveryUsername");

    const recoveryEmail =
        document.getElementById("recoveryEmail");

    const recoveryServiceName =
        document.getElementById("recoveryServiceName");

    const recoveryServicePrice =
        document.getElementById("recoveryServicePrice");

    const continueRecoveryPayment =
        document.getElementById("continueRecoveryPayment");


    // ========================================================
    // LOADER
    // ========================================================

    window.addEventListener("load", () => {

        setTimeout(() => {

            if (!loader) return;

            loader.style.opacity = "0";
            loader.style.pointerEvents = "none";

            setTimeout(() => {
                loader.style.display = "none";
            }, 500);

        }, 500);

    });


    // ========================================================
    // PARTICLES
    // ========================================================

    function createParticles() {

        if (!particles) return;

        particles.innerHTML = "";

        for (let i = 0; i < 35; i++) {

            const particle =
                document.createElement("span");

            particle.style.left =
                `${Math.random() * 100}%`;

            particle.style.animationDelay =
                `${Math.random() * 15}s`;

            particle.style.animationDuration =
                `${10 + Math.random() * 15}s`;

            particles.appendChild(particle);
        }
    }

    createParticles();


    // ========================================================
    // SCROLL PROGRESS
    // ========================================================

    window.addEventListener("scroll", () => {

        if (!progressBar) return;

        const scrollTop = window.scrollY;

        const documentHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const progress =
            documentHeight > 0
                ? (scrollTop / documentHeight) * 100
                : 0;

        progressBar.style.width =
            `${progress}%`;

    });


    // ========================================================
    // AUTH STORAGE
    // ========================================================

    function getToken() {

        return localStorage.getItem("risx_token");

    }


    function getStoredUser() {

        const storedUser =
            localStorage.getItem("risx_user");

        if (!storedUser) {
            return null;
        }

        try {

            return JSON.parse(storedUser);

        } catch (error) {

            console.error(
                "Invalid stored user:",
                error
            );

            return null;
        }
    }


    function saveAuth(token, user) {

        if (!token || !user) {
            return false;
        }

        localStorage.setItem(
            "risx_token",
            token
        );

        localStorage.setItem(
            "risx_user",
            JSON.stringify(user)
        );

        return true;
    }


    function clearAuth() {

        localStorage.removeItem("risx_token");
        localStorage.removeItem("risx_user");

        currentUser = null;
    }


    // ========================================================
    // NAVBAR
    // ========================================================

    function updateNavbar() {

        if (currentUser) {

            if (loginButton) {
                loginButton.style.display = "none";
            }

            if (userArea) {
                userArea.style.display = "flex";
            }

            if (navUserName) {
                navUserName.textContent =
                    currentUser.name || "User";
            }

            if (ordersNav) {
                ordersNav.style.display = "block";
            }

            if (ordersSection) {
                ordersSection.style.display = "block";
            }

            if (dashboard) {
                dashboard.style.display = "block";
            }

            if (profileName) {
                profileName.textContent =
                    currentUser.name || "User";
            }

            if (profileEmail) {
                profileEmail.textContent =
                    currentUser.email || "";
            }

            if (profileRole) {
                profileRole.textContent =
                    currentUser.role || "CUSTOMER";
            }

        } else {

            if (loginButton) {
                loginButton.style.display = "inline-flex";
            }

            if (userArea) {
                userArea.style.display = "none";
            }

            if (ordersNav) {
                ordersNav.style.display = "none";
            }

            if (ordersSection) {
                ordersSection.style.display = "none";
            }

            if (dashboard) {
                dashboard.style.display = "none";
            }
        }
    }


    // ========================================================
    // MESSAGES
    // ========================================================

    function clearMessages() {

        [
            loginMessage,
            registerMessage,
            otpMessage,
            orderMessage,
            recoveryDetailsMessage
        ].forEach(element => {

            if (!element) return;

            element.textContent = "";
            element.className = "auth-message";

        });
    }


    function showMessage(element, message, success = false) {

        if (!element) return;

        element.textContent = message;

        element.className =
            success
                ? "auth-message message-success"
                : "auth-message message-error";
    }


    // ========================================================
    // AUTH MODAL
    // ========================================================

    function openLogin() {

        if (!authModal) return;

        authModal.classList.add("active");
        authModal.style.display = "flex";

        showLoginForm();
    }


    function closeAuthModal() {

        if (!authModal) return;

        authModal.classList.remove("active");
        authModal.style.display = "none";
    }


    function showLoginForm() {

        if (loginFormContainer) {
            loginFormContainer.style.display = "block";
        }

        if (registerFormContainer) {
            registerFormContainer.style.display = "none";
        }

        if (otpFormContainer) {
            otpFormContainer.style.display = "none";
        }

        clearMessages();
    }


    function showRegisterForm() {

        if (loginFormContainer) {
            loginFormContainer.style.display = "none";
        }

        if (registerFormContainer) {
            registerFormContainer.style.display = "block";
        }

        if (otpFormContainer) {
            otpFormContainer.style.display = "none";
        }

        clearMessages();
    }


    function showOTPForm(email) {

        if (loginFormContainer) {
            loginFormContainer.style.display = "none";
        }

        if (registerFormContainer) {
            registerFormContainer.style.display = "none";
        }

        if (otpFormContainer) {
            otpFormContainer.style.display = "block";
        }

        if (otpEmailDisplay) {
            otpEmailDisplay.textContent =
                `OTP sent to ${email}`;
        }

        if (otpInput) {
            otpInput.value = "";
            otpInput.focus();
        }

        if (otpMessage) {
            otpMessage.textContent = "";
            otpMessage.className = "auth-message";
        }

        sessionStorage.setItem(
            "risx_verification_email",
            email
        );
    }


    // ========================================================
    // AUTH BUTTONS
    // ========================================================

    if (loginButton) {

        loginButton.addEventListener(
            "click",
            openLogin
        );

    }


    if (closeAuth) {

        closeAuth.addEventListener(
            "click",
            closeAuthModal
        );

    }


    if (showRegister) {

        showRegister.addEventListener(
            "click",
            showRegisterForm
        );

    }


    if (showLogin) {

        showLogin.addEventListener(
            "click",
            showLoginForm
        );

    }


    if (backToRegister) {

        backToRegister.addEventListener(
            "click",
            () => {

                sessionStorage.removeItem(
                    "risx_verification_email"
                );

                showRegisterForm();

            }
        );

    }


    if (authModal) {

        authModal.addEventListener(
            "click",
            event => {

                if (event.target === authModal) {
                    closeAuthModal();
                }

            }
        );

    }


    // ========================================================
    // REGISTER
    // ========================================================

    if (registerForm) {

        registerForm.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const name =
                    document
                        .getElementById("registerName")
                        ?.value
                        .trim();

                const email =
                    document
                        .getElementById("registerEmail")
                        ?.value
                        .trim()
                        .toLowerCase();

                const password =
                    document
                        .getElementById("registerPassword")
                        ?.value;

                if (!name || !email || !password) {

                    showMessage(
                        registerMessage,
                        "Please fill all fields."
                    );

                    return;
                }

                const submitButton =
                    document.getElementById(
                        "registerSubmit"
                    );

                if (submitButton) {

                    submitButton.disabled = true;
                    submitButton.textContent = "Creating...";

                }

                try {

                    const response =
                        await fetch(
                            `${API_BASE}/auth/register`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body: JSON.stringify({
                                    name,
                                    email,
                                    password
                                })
                            }
                        );

                    const data =
                        await response.json();

                    if (!response.ok) {

                        showMessage(
                            registerMessage,
                            data.message ||
                            "Registration failed."
                        );

                        return;
                    }

                    registerForm.reset();

                    showOTPForm(
                        data.email || email
                    );

                } catch (error) {

                    console.error(
                        "Register error:",
                        error
                    );

                    showMessage(
                        registerMessage,
                        "Cannot connect to RISX backend. Make sure the server is running."
                    );

                } finally {

                    if (submitButton) {

                        submitButton.disabled = false;
                        submitButton.textContent =
                            "Create Account";

                    }
                }
            }
        );
    }


    // ========================================================
    // VERIFY OTP
    // ========================================================

    if (otpForm) {

        otpForm.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const email =
                    sessionStorage.getItem(
                        "risx_verification_email"
                    );

                const otp =
                    otpInput?.value.trim();

                if (!email) {

                    showMessage(
                        otpMessage,
                        "Verification session expired. Please register again."
                    );

                    return;
                }

                if (!otp || !/^\d{6}$/.test(otp)) {

                    showMessage(
                        otpMessage,
                        "Please enter a valid 6-digit OTP."
                    );

                    return;
                }

                if (verifyOtpButton) {

                    verifyOtpButton.disabled = true;
                    verifyOtpButton.textContent =
                        "Verifying...";

                }

                try {

                    const response =
                        await fetch(
                            `${API_BASE}/auth/verify-otp`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body: JSON.stringify({
                                    email,
                                    otp
                                })
                            }
                        );

                    const data =
                        await response.json();

                    if (!response.ok) {

                        showMessage(
                            otpMessage,
                            data.message ||
                            "Invalid OTP."
                        );

                        return;
                    }

                    if (!data.token || !data.user) {

                        throw new Error(
                            "Invalid authentication response from server."
                        );
                    }

                    saveAuth(
                        data.token,
                        data.user
                    );

                    currentUser = data.user;

                    sessionStorage.removeItem(
                        "risx_verification_email"
                    );

                    updateNavbar();
                    closeAuthModal();
                    loadOrders();

                    showToast(
                        `Welcome to RISX GTI, ${currentUser.name}!`
                    );

                } catch (error) {

                    console.error(
                        "OTP verification error:",
                        error
                    );

                    showMessage(
                        otpMessage,
                        error.message ||
                        "Cannot connect to RISX backend."
                    );

                } finally {

                    if (verifyOtpButton) {

                        verifyOtpButton.disabled = false;
                        verifyOtpButton.textContent =
                            "Verify Email";

                    }
                }
            }
        );
    }


    // ========================================================
    // RESEND OTP
    // ========================================================

    if (resendOtpButton) {

        resendOtpButton.addEventListener(
            "click",
            async () => {

                const email =
                    sessionStorage.getItem(
                        "risx_verification_email"
                    );

                if (!email) {

                    showMessage(
                        otpMessage,
                        "Email not found. Please register again."
                    );

                    return;
                }

                resendOtpButton.disabled = true;
                resendOtpButton.textContent = "Sending...";

                try {

                    const response =
                        await fetch(
                            `${API_BASE}/auth/resend-otp`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body: JSON.stringify({
                                    email
                                })
                            }
                        );

                    const data =
                        await response.json();

                    if (!response.ok) {

                        throw new Error(
                            data.message ||
                            "Failed to resend OTP."
                        );

                    }

                    showMessage(
                        otpMessage,
                        "A new OTP has been sent to your email.",
                        true
                    );

                    if (otpInput) {

                        otpInput.value = "";
                        otpInput.focus();

                    }

                } catch (error) {

                    console.error(
                        "Resend OTP error:",
                        error
                    );

                    showMessage(
                        otpMessage,
                        error.message ||
                        "Failed to resend OTP."
                    );

                } finally {

                    resendOtpButton.disabled = false;
                    resendOtpButton.textContent =
                        "Resend OTP";

                }
            }
        );
    }


    // ========================================================
    // OTP INPUT
    // ========================================================

    if (otpInput) {

        otpInput.addEventListener(
            "input",
            () => {

                otpInput.value =
                    otpInput.value
                        .replace(/\D/g, "")
                        .slice(0, 6);

            }
        );
    }


    // ========================================================
    // LOGIN
    // ========================================================

    if (loginForm) {

        loginForm.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const email =
                    document
                        .getElementById("loginEmail")
                        ?.value
                        .trim()
                        .toLowerCase();

                const password =
                    document
                        .getElementById("loginPassword")
                        ?.value;

                if (!email || !password) {

                    showMessage(
                        loginMessage,
                        "Please enter email and password."
                    );

                    return;
                }

                const submitButton =
                    document.getElementById(
                        "loginSubmit"
                    );

                if (submitButton) {

                    submitButton.disabled = true;
                    submitButton.textContent =
                        "Logging in...";

                }

                try {

                    const response =
                        await fetch(
                            `${API_BASE}/auth/login`,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body: JSON.stringify({
                                    email,
                                    password
                                })
                            }
                        );

                    const data =
                        await response.json();

                    if (!response.ok) {

                        if (data.requiresVerification) {

                            showOTPForm(
                                data.email || email
                            );

                            return;
                        }

                        showMessage(
                            loginMessage,
                            data.message ||
                            "Login failed."
                        );

                        return;
                    }

                    if (!data.token || !data.user) {

                        throw new Error(
                            "Invalid login response from server."
                        );
                    }

                    saveAuth(
                        data.token,
                        data.user
                    );

                    currentUser = data.user;

                    updateNavbar();
                    closeAuthModal();
                    loginForm.reset();
                    loadOrders();

                    showToast(
                        `Welcome back, ${currentUser.name}!`
                    );

                } catch (error) {

                    console.error(
                        "Login error:",
                        error
                    );

                    showMessage(
                        loginMessage,
                        "Cannot connect to RISX backend. Make sure the server is running."
                    );

                } finally {

                    if (submitButton) {

                        submitButton.disabled = false;
                        submitButton.textContent = "Login";

                    }
                }
            }
        );
    }


    // ========================================================
    // LOGOUT
    // ========================================================

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            () => {

                clearAuth();
                updateNavbar();

                if (ordersContainer) {

                    ordersContainer.innerHTML = `
                        <div class="glass empty-orders">
                            <p>
                                Please login to view your orders.
                            </p>
                        </div>
                    `;

                }

                showToast(
                    "You have been logged out."
                );

            }
        );
    }


    // ========================================================
    // SERVICES
    // ========================================================

    async function loadServices() {

        if (!servicesGrid) return;

        try {

            const response =
                await fetch(
                    `${API_BASE}/services`
                );

            const data =
                await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Failed to load services."
                );

            }

            const services =
                data.services || [];

            if (!services.length) {

                servicesGrid.innerHTML = `
                    <div class="glass loading-services">
                        No services available right now.
                    </div>
                `;

                return;
            }

            servicesGrid.innerHTML = "";

            services.forEach(service => {

                const card =
                    document.createElement("div");

                card.className = "card";

                const price =
                    Number(service.price || 0);

                card.innerHTML = `
                    <div>
                        <div class="card-title">
                            ${escapeHTML(service.name)}
                        </div>

                        <div class="card-description">
                            ${escapeHTML(
                                service.description ||
                                "Professional RISX service."
                            )}
                        </div>
                    </div>

                    <div class="card-bottom">

                        <div class="service-price">
                            ₹${price.toFixed(2)}
                        </div>

                        <button
                            class="order-btn"
                            type="button">
                            Order
                        </button>

                    </div>
                `;

                const orderButton =
                    card.querySelector(".order-btn");

                if (orderButton) {

                    orderButton.addEventListener(
                        "click",
                        () => {

                            openOrderModal(service);

                        }
                    );

                }

                servicesGrid.appendChild(card);

            });

        } catch (error) {

            console.error(
                "Services error:",
                error
            );

            servicesGrid.innerHTML = `
                <div class="glass loading-services">
                    Unable to load services.
                    <br>
                    <small>
                        Make sure RISX backend is running.
                    </small>
                </div>
            `;
        }
    }


    // ========================================================
    // CHECK INSTAGRAM RECOVERY
    // ========================================================

    function isInstagramRecovery(service) {

        if (!service) return false;

        const name =
            String(service.name || "")
                .toLowerCase();

        return (
            name.includes("instagram") &&
            (
                name.includes("recover") ||
                name.includes("recovery")
            )
        );
    }


    // ========================================================
    // NORMAL ORDER MODAL
    // ========================================================

    function openOrderModal(service) {

        if (!currentUser) {

            openLogin();

            showMessage(
                loginMessage,
                "Please login first to place an order."
            );

            return;
        }

        selectedService = service;
        serviceDetails = null;

        if (isInstagramRecovery(service)) {

            openRecoveryDetailsModal(service);

            return;
        }

        updateOrderModal();

    }


    function updateOrderModal() {

        if (!selectedService) return;

        if (orderServiceName) {

            orderServiceName.textContent =
                selectedService.name;

        }

        if (orderServicePrice) {

            orderServicePrice.textContent =
                `₹${Number(
                    selectedService.price || 0
                ).toFixed(2)}`;

        }

        if (orderQuantity) {

            orderQuantity.value = "1";

        }

        updateOrderTotal();

        if (orderMessage) {

            orderMessage.textContent = "";
            orderMessage.className = "auth-message";

        }

        if (orderModal) {

            orderModal.classList.add("active");
            orderModal.style.display = "flex";

        }
    }


    function closeOrderModal() {

        if (!orderModal) return;

        orderModal.classList.remove("active");
        orderModal.style.display = "none";
    }


    if (closeOrder) {

        closeOrder.addEventListener(
            "click",
            closeOrderModal
        );

    }


    if (orderModal) {

        orderModal.addEventListener(
            "click",
            event => {

                if (event.target === orderModal) {
                    closeOrderModal();
                }

            }
        );

    }


    // ========================================================
    // ORDER TOTAL
    // ========================================================

    function updateOrderTotal() {

        if (!orderQuantity || !orderTotal) {
            return;
        }

        let quantity =
            Number(orderQuantity.value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            quantity = 1;
        }

        orderQuantity.value = quantity;

        const price =
            selectedService
                ? Number(selectedService.price || 0)
                : 0;

        const total =
            price * quantity;

        orderTotal.textContent =
            `₹${total.toFixed(2)}`;
    }


    if (orderQuantity) {

        orderQuantity.addEventListener(
            "input",
            updateOrderTotal
        );

        orderQuantity.addEventListener(
            "change",
            updateOrderTotal
        );

    }


    // ========================================================
    // RECOVERY DETAILS MODAL
    // ========================================================

    function openRecoveryDetailsModal(service) {

        selectedService = service;

        if (recoveryServiceName) {

            recoveryServiceName.textContent =
                service.name;

        }

        if (recoveryServicePrice) {

            recoveryServicePrice.textContent =
                `₹${Number(
                    service.price || 0
                ).toFixed(2)}`;

        }

        if (recoveryDetailsMessage) {

            recoveryDetailsMessage.textContent = "";
            recoveryDetailsMessage.className =
                "auth-message";

        }

        // Prefill user's account information
        if (currentUser) {

            if (recoveryName) {
                recoveryName.value =
                    currentUser.name || "";
            }

            if (recoveryEmail) {
                recoveryEmail.value =
                    currentUser.email || "";
            }

        }

        if (recoveryDetailsModal) {

            recoveryDetailsModal.classList.add("active");
            recoveryDetailsModal.style.display = "flex";

        }
    }


    function closeRecoveryDetailsModal() {

        if (!recoveryDetailsModal) return;

        recoveryDetailsModal.classList.remove("active");
        recoveryDetailsModal.style.display = "none";
    }


    if (closeRecoveryDetails) {

        closeRecoveryDetails.addEventListener(
            "click",
            closeRecoveryDetailsModal
        );

    }


    if (recoveryDetailsModal) {

        recoveryDetailsModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    recoveryDetailsModal
                ) {

                    closeRecoveryDetailsModal();

                }

            }
        );

    }


    // ========================================================
    // RECOVERY DETAILS SUBMIT
    // ========================================================

    if (recoveryDetailsForm) {

        recoveryDetailsForm.addEventListener(
            "submit",
            event => {

                event.preventDefault();

                if (!currentUser) {

                    closeRecoveryDetailsModal();
                    openLogin();

                    showMessage(
                        loginMessage,
                        "Please login before placing an order."
                    );

                    return;
                }

                if (!selectedService) {

                    showMessage(
                        recoveryDetailsMessage,
                        "Please select a service."
                    );

                    return;
                }

                const name =
                    recoveryName?.value.trim();

                const mobile =
                    recoveryMobile?.value.trim();

                const username =
                    recoveryUsername?.value
                        .trim()
                        .replace(/^@/, "");

                const email =
                    recoveryEmail?.value
                        .trim()
                        .toLowerCase();

                if (!name) {

                    showMessage(
                        recoveryDetailsMessage,
                        "Please enter your full name."
                    );

                    recoveryName?.focus();

                    return;
                }

                if (
                    !/^[0-9+\-\s()]{10,15}$/.test(
                        mobile
                    )
                ) {

                    showMessage(
                        recoveryDetailsMessage,
                        "Please enter a valid mobile number."
                    );

                    recoveryMobile?.focus();

                    return;
                }

                if (!username) {

                    showMessage(
                        recoveryDetailsMessage,
                        "Please enter your Instagram username."
                    );

                    recoveryUsername?.focus();

                    return;
                }

                if (
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                        email
                    )
                ) {

                    showMessage(
                        recoveryDetailsMessage,
                        "Please enter a valid email address."
                    );

                    recoveryEmail?.focus();

                    return;
                }

                serviceDetails = {

                    name,

                    mobile,

                    instagramUsername:
                        `@${username}`,

                    email

                };

                closeRecoveryDetailsModal();

                updateOrderModal();

                showMessage(
                    orderMessage,
                    "Details saved. Review your order and continue to payment.",
                    true
                );

            }
        );
    }


    // ========================================================
    // CREATE ORDER + RAZORPAY
    // ========================================================

    if (confirmOrder) {

        confirmOrder.addEventListener(
            "click",
            async () => {

                if (!currentUser) {

                    closeOrderModal();
                    openLogin();

                    return;
                }

                if (!selectedService) {

                    showToast(
                        "Please select a service."
                    );

                    return;
                }

                const token =
                    getToken();

                if (!token) {

                    clearAuth();
                    updateNavbar();
                    closeOrderModal();
                    openLogin();

                    showMessage(
                        loginMessage,
                        "Your session expired. Please login again."
                    );

                    return;
                }

                const quantity =
                    Number(
                        orderQuantity?.value
                    );

                if (
                    !Number.isInteger(quantity) ||
                    quantity < 1
                ) {

                    showMessage(
                        orderMessage,
                        "Please enter a valid quantity."
                    );

                    return;
                }

                if (
                    typeof window.Razorpay !==
                    "function"
                ) {

                    showMessage(
                        orderMessage,
                        "Razorpay Checkout failed to load. Please refresh the page."
                    );

                    return;
                }

                // Recovery service must have details
                if (
                    isInstagramRecovery(
                        selectedService
                    ) &&
                    !serviceDetails
                ) {

                    closeOrderModal();

                    openRecoveryDetailsModal(
                        selectedService
                    );

                    return;
                }

                confirmOrder.disabled = true;
                confirmOrder.textContent =
                    "Creating Order...";

                try {

                    // =================================================
                    // STEP 1 - CREATE RISX DATABASE ORDER
                    // =================================================

                    const orderResponse =
                        await fetch(
                            `${API_BASE}/orders`,
                            {
                                method: "POST",

                                headers: {

                                    "Content-Type":
                                        "application/json",

                                    "Authorization":
                                        `Bearer ${token}`

                                },

                                body: JSON.stringify({

                                    serviceId:
                                        selectedService.id,

                                    quantity,

                                    customerDetails:
                                        serviceDetails

                                })

                            }
                        );

                    const orderData =
                        await orderResponse.json();

                    if (
                        orderResponse.status === 401 ||
                        orderResponse.status === 403
                    ) {

                        clearAuth();
                        updateNavbar();
                        closeOrderModal();
                        openLogin();

                        showMessage(
                            loginMessage,
                            "Your session expired. Please login again."
                        );

                        return;
                    }

                    if (!orderResponse.ok) {

                        throw new Error(
                            orderData.message ||
                            "Failed to create order."
                        );
                    }

                    const risxOrder =
                        orderData.order ||
                        orderData;

                    const risxOrderId =
                        risxOrder.id;

                    if (!risxOrderId) {

                        throw new Error(
                            "Backend did not return an order ID."
                        );
                    }

                    // =================================================
                    // STEP 2 - CREATE RAZORPAY ORDER
                    // =================================================

                    confirmOrder.textContent =
                        "Opening Payment...";

                    const paymentResponse =
                        await fetch(
                            `${API_BASE}/payment/create-order`,
                            {
                                method: "POST",

                                headers: {

                                    "Content-Type":
                                        "application/json",

                                    "Authorization":
                                        `Bearer ${token}`

                                },

                                body: JSON.stringify({

                                    orderId:
                                        risxOrderId

                                })

                            }
                        );

                    const paymentData =
                        await paymentResponse.json();

                    if (
                        paymentResponse.status === 401 ||
                        paymentResponse.status === 403
                    ) {

                        clearAuth();
                        updateNavbar();
                        closeOrderModal();
                        openLogin();

                        showMessage(
                            loginMessage,
                            "Your session expired. Please login again."
                        );

                        return;
                    }

                    if (!paymentResponse.ok) {

                        throw new Error(
                            paymentData.message ||
                            "Failed to create payment."
                        );
                    }

                    if (
                        !paymentData.razorpayOrderId ||
                        !paymentData.keyId
                    ) {

                        throw new Error(
                            "Invalid Razorpay response from server."
                        );
                    }

                    // =================================================
                    // STEP 3 - RAZORPAY CHECKOUT
                    // =================================================

                    const options = {

                        key:
                            paymentData.keyId,

                        amount:
                            paymentData.amount,

                        currency:
                            paymentData.currency || "INR",

                        name:
                            "RISX GTI",

                        description:
                            selectedService.name,

                        order_id:
                            paymentData.razorpayOrderId,

                        prefill: {

                            name:
                                currentUser.name || "",

                            email:
                                currentUser.email || ""

                        },

                        notes: {

                            risxOrderId:
                                String(risxOrderId)

                        },

                        theme: {

                            color:
                                "#00e5ff"

                        },

                        handler:
                            async function (
                                paymentResponse
                            ) {

                                await verifyPayment(
                                    paymentResponse,
                                    token
                                );

                            },

                        modal: {

                            ondismiss:
                                function () {

                                    confirmOrder.disabled =
                                        false;

                                    confirmOrder.textContent =
                                        "Place Order";

                                    showToast(
                                        "Payment window closed."
                                    );

                                }

                        }

                    };

                    const checkout =
                        new window.Razorpay(
                            options
                        );

                    checkout.on(
                        "payment.failed",
                        function (response) {

                            console.error(
                                "Razorpay payment failed:",
                                response.error
                            );

                            showMessage(
                                orderMessage,
                                response.error?.description ||
                                "Payment failed. Please try again."
                            );

                            confirmOrder.disabled =
                                false;

                            confirmOrder.textContent =
                                "Place Order";

                        }
                    );

                    checkout.open();

                } catch (error) {

                    console.error(
                        "Create/payment error:",
                        error
                    );

                    showMessage(
                        orderMessage,
                        error.message ||
                        "Unable to start payment."
                    );

                    confirmOrder.disabled = false;
                    confirmOrder.textContent =
                        "Place Order";
                }
            }
        );
    }


    // ========================================================
    // VERIFY PAYMENT
    // ========================================================

    async function verifyPayment(
        paymentResponse,
        token
    ) {

        try {

            showToast(
                "Payment received. Verifying..."
            );

            const response =
                await fetch(
                    `${API_BASE}/payment/verify`,
                    {
                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${token}`

                        },

                        body: JSON.stringify({

                            razorpay_order_id:
                                paymentResponse.razorpay_order_id,

                            razorpay_payment_id:
                                paymentResponse.razorpay_payment_id,

                            razorpay_signature:
                                paymentResponse.razorpay_signature

                        })

                    }
                );

            const data =
                await response.json();

            if (
                response.status === 401 ||
                response.status === 403
            ) {

                clearAuth();
                updateNavbar();
                closeOrderModal();
                openLogin();

                showMessage(
                    loginMessage,
                    "Your session expired. Please login again."
                );

                return;
            }

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Payment verification failed."
                );
            }

            showToast(
                "Payment successful! Order confirmed."
            );

            closeOrderModal();

            selectedService = null;
            serviceDetails = null;

            if (orderQuantity) {
                orderQuantity.value = "1";
            }

            loadOrders();

            if (ordersSection) {

                ordersSection.style.display = "block";

                ordersSection.scrollIntoView({
                    behavior: "smooth"
                });

            }

            confirmOrder.disabled = false;
            confirmOrder.textContent =
                "Place Order";

        } catch (error) {

            console.error(
                "Payment verification error:",
                error
            );

            showMessage(
                orderMessage,
                error.message ||
                "Payment verification failed."
            );

            confirmOrder.disabled = false;
            confirmOrder.textContent =
                "Place Order";
        }
    }


    // ========================================================
    // LOAD ORDERS
    // ========================================================

    async function loadOrders() {

        if (!ordersContainer) return;

        const token =
            getToken();

        if (!token) {

            ordersContainer.innerHTML = `
                <div class="glass empty-orders">
                    <p>
                        Please login to view your orders.
                    </p>
                </div>
            `;

            return;
        }

        ordersContainer.innerHTML = `
            <div class="glass empty-orders">
                <p>
                    Loading your orders...
                </p>
            </div>
        `;

        try {

            const response =
                await fetch(
                    `${API_BASE}/orders/my`,
                    {
                        method: "GET",

                        headers: {
                            "Authorization":
                                `Bearer ${token}`
                        }
                    }
                );

            const data =
                await response.json();

            if (
                response.status === 401 ||
                response.status === 403
            ) {

                clearAuth();
                updateNavbar();

                ordersContainer.innerHTML = `
                    <div class="glass empty-orders">
                        <p>
                            Your session expired.
                            Please login again.
                        </p>
                    </div>
                `;

                return;
            }

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Failed to fetch orders."
                );
            }

            renderOrders(
                data.orders || []
            );

        } catch (error) {

            console.error(
                "Load orders error:",
                error
            );

            ordersContainer.innerHTML = `
                <div class="glass empty-orders">
                    <p>
                        Unable to load your orders.
                    </p>
                </div>
            `;
        }
    }


    // ========================================================
    // RENDER ORDERS
    // ========================================================

    function renderOrders(orders) {

        if (!ordersContainer) return;

        if (!orders.length) {

            ordersContainer.innerHTML = `
                <div class="glass empty-orders">

                    <i
                        class="fas fa-box-open"
                        style="
                            font-size:40px;
                            margin-bottom:15px;
                        "
                    ></i>

                    <p>
                        You haven't placed any orders yet.
                    </p>

                </div>
            `;

            return;
        }

        ordersContainer.innerHTML = "";

        orders.forEach(order => {

            const card =
                document.createElement("div");

            card.className = "order-card";

            const rawStatus =
                String(
                    order.status || "PENDING"
                );

            const status =
                rawStatus.toLowerCase();

            const serviceName =
                order.service?.name ||
                "Unknown Service";

            const quantity =
                order.quantity || 1;

            const total =
                Number(
                    order.totalAmount || 0
                );

            const createdAt =
                order.createdAt
                    ? new Date(
                        order.createdAt
                    ).toLocaleString("en-IN")
                    : "Unknown";

            const paymentStatus =
                order.payment?.status ||
                "PENDING";

            card.innerHTML = `

                <div class="order-header">

                    <div>

                        <div class="order-number">
                            ${escapeHTML(
                                order.orderNumber ||
                                `Order #${order.id}`
                            )}
                        </div>

                        <div class="order-date">
                            ${escapeHTML(
                                createdAt
                            )}
                        </div>

                    </div>

                    <span
                        class="status status-${escapeHTML(
                            status
                        )}"
                    >
                        ${escapeHTML(
                            rawStatus
                        )}
                    </span>

                </div>


                <div class="order-info">

                    <div>

                        <small>
                            Service
                        </small>

                        <strong>
                            ${escapeHTML(
                                serviceName
                            )}
                        </strong>

                    </div>


                    <div>

                        <small>
                            Quantity
                        </small>

                        <strong>
                            ${escapeHTML(
                                String(quantity)
                            )}
                        </strong>

                    </div>


                    <div>

                        <small>
                            Payment
                        </small>

                        <strong>
                            ${escapeHTML(
                                paymentStatus
                            )}
                        </strong>

                    </div>

                </div>


                <div class="order-footer">

                    <div class="order-total">
                        ₹${total.toFixed(2)}
                    </div>

                    <div>
                        ${escapeHTML(
                            rawStatus
                        )}
                    </div>

                </div>
            `;

            ordersContainer.appendChild(card);

        });
    }


    // ========================================================
    // REFRESH ORDERS
    // ========================================================

    if (refreshOrders) {

        refreshOrders.addEventListener(
            "click",
            loadOrders
        );

    }


    // ========================================================
    // DASHBOARD ORDERS
    // ========================================================

    if (dashboardOrdersButton) {

        dashboardOrdersButton.addEventListener(
            "click",
            () => {

                if (!currentUser) {

                    openLogin();

                    return;
                }

                if (ordersSection) {

                    ordersSection.style.display =
                        "block";

                    ordersSection.scrollIntoView({
                        behavior: "smooth"
                    });

                }

                loadOrders();

            }
        );

    }


    // ========================================================
    // ESCAPE HTML
    // ========================================================

    function escapeHTML(value) {

        const div =
            document.createElement("div");

        div.textContent =
            String(value ?? "");

        return div.innerHTML;
    }


    // ========================================================
    // TOAST
    // ========================================================

    function showToast(message) {

        const oldToast =
            document.getElementById("risxToast");

        if (oldToast) {
            oldToast.remove();
        }

        const toast =
            document.createElement("div");

        toast.id = "risxToast";
        toast.textContent = message;

        Object.assign(
            toast.style,
            {
                position: "fixed",
                bottom: "30px",
                left: "50%",
                transform:
                    "translateX(-50%) translateY(20px)",
                padding: "14px 22px",
                borderRadius: "50px",
                background:
                    "linear-gradient(135deg,#00e5ff,#8b5cf6)",
                color: "#fff",
                fontWeight: "600",
                fontSize: "14px",
                zIndex: "1000000",
                boxShadow:
                    "0 0 30px rgba(0,229,255,.35)",
                opacity: "0",
                transition: ".3s"
            }
        );

        document.body.appendChild(toast);

        requestAnimationFrame(() => {

            toast.style.opacity = "1";

            toast.style.transform =
                "translateX(-50%) translateY(0)";

        });

        setTimeout(() => {

            toast.style.opacity = "0";

            toast.style.transform =
                "translateX(-50%) translateY(20px)";

            setTimeout(() => {

                toast.remove();

            }, 300);

        }, 2500);
    }


    // ========================================================
    // RESTORE SESSION
    // ========================================================

    async function restoreSession() {

        const token =
            getToken();

        const storedUser =
            getStoredUser();

        if (!token || !storedUser) {

            currentUser = null;

            updateNavbar();

            return;
        }

        currentUser =
            storedUser;

        updateNavbar();
        loadOrders();

        try {

            const response =
                await fetch(
                    `${API_BASE}/auth/me`,
                    {
                        method: "GET",

                        headers: {
                            "Authorization":
                                `Bearer ${token}`
                        }
                    }
                );

            if (
                response.status === 401 ||
                response.status === 403
            ) {

                clearAuth();
                updateNavbar();

                return;
            }

            if (!response.ok) {

                console.warn(
                    "Could not verify session."
                );

                return;
            }

            const data =
                await response.json();

            if (data.user) {

                currentUser =
                    data.user;

                localStorage.setItem(
                    "risx_user",
                    JSON.stringify(data.user)
                );

                updateNavbar();

            }

        } catch (error) {

            console.error(
                "Session restore error:",
                error
            );

        }
    }


    // ========================================================
    // INITIALIZE
    // ========================================================

    updateNavbar();

    loadServices();

    restoreSession();


    console.log(
        "%cRISX GTI",
        "color:#00E5FF;font-size:24px;font-weight:bold;"
    );

    console.log(
        "%cFrontend initialized",
        "color:#8B5CF6;font-size:14px;"
    );

});

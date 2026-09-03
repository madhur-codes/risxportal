"use strict";

/* =========================================================
   RISX PORTAL FRONTEND
   Backend:
   https://risxportal-backend.onrender.com/api
========================================================= */

const API_BASE =
    "https://risxportal-backend.onrender.com/api";


document.addEventListener(
    "DOMContentLoaded",
    () => {

        /* =================================================
           DOM
        ================================================= */

        const loader =
            document.getElementById("loader");

        const progressBar =
            document.getElementById("progressBar");

        const particles =
            document.getElementById("particles");

        const loginButton =
            document.getElementById("loginButton");

        const heroLoginButton =
            document.getElementById("heroLoginButton");

        const logoutButton =
            document.getElementById("logoutButton");

        const userArea =
            document.getElementById("userArea");

        const navUserName =
            document.getElementById("navUserName");

        const dashboardNav =
            document.getElementById("dashboardNav");

        const ordersNav =
            document.getElementById("ordersNav");

        const dashboard =
            document.getElementById("dashboard");

        const ordersSection =
            document.getElementById("orders");

        const profileName =
            document.getElementById("profileName");

        const profileEmail =
            document.getElementById("profileEmail");

        const profileRole =
            document.getElementById("profileRole");

        const profileInitial =
            document.getElementById("profileInitial");

        const dashboardOrdersButton =
            document.getElementById(
                "dashboardOrdersButton"
            );


        /* =================================================
           AUTH
        ================================================= */

        const authModal =
            document.getElementById("authModal");

        const closeAuth =
            document.getElementById("closeAuth");

        const loginFormContainer =
            document.getElementById(
                "loginFormContainer"
            );

        const registerFormContainer =
            document.getElementById(
                "registerFormContainer"
            );

        const otpFormContainer =
            document.getElementById(
                "otpFormContainer"
            );

        const loginForm =
            document.getElementById("loginForm");

        const registerForm =
            document.getElementById(
                "registerForm"
            );

        const otpForm =
            document.getElementById("otpForm");

        const showRegister =
            document.getElementById(
                "showRegister"
            );

        const showLogin =
            document.getElementById(
                "showLogin"
            );

        const backToRegister =
            document.getElementById(
                "backToRegister"
            );

        const resendOtpButton =
            document.getElementById(
                "resendOtpButton"
            );

        const verifyOtpButton =
            document.getElementById(
                "verifyOtpButton"
            );

        const otpInput =
            document.getElementById("otpInput");

        const otpEmailDisplay =
            document.getElementById(
                "otpEmailDisplay"
            );

        const loginMessage =
            document.getElementById(
                "loginMessage"
            );

        const registerMessage =
            document.getElementById(
                "registerMessage"
            );

        const otpMessage =
            document.getElementById(
                "otpMessage"
            );


        /* =================================================
           SERVICES
        ================================================= */

        const servicesGrid =
            document.getElementById(
                "servicesGrid"
            );


        /* =================================================
           ORDER
        ================================================= */

        const orderModal =
            document.getElementById(
                "orderModal"
            );

        const closeOrder =
            document.getElementById(
                "closeOrder"
            );

        const orderForm =
            document.getElementById(
                "orderForm"
            );

        const orderServiceName =
            document.getElementById(
                "orderServiceName"
            );

        const orderServicePrice =
            document.getElementById(
                "orderServicePrice"
            );

        const customerName =
            document.getElementById(
                "customerName"
            );

        const customerMobile =
            document.getElementById(
                "customerMobile"
            );

        const customerInstagram =
            document.getElementById(
                "customerInstagram"
            );

        const customerEmail =
            document.getElementById(
                "customerEmail"
            );

        const orderQuantity =
            document.getElementById(
                "orderQuantity"
            );

        const orderTotal =
            document.getElementById(
                "orderTotal"
            );

        const confirmOrder =
            document.getElementById(
                "confirmOrder"
            );

        const orderMessage =
            document.getElementById(
                "orderMessage"
            );


        /* =================================================
           ORDERS
        ================================================= */

        const ordersContainer =
            document.getElementById(
                "ordersContainer"
            );

        const refreshOrders =
            document.getElementById(
                "refreshOrders"
            );


        /* =================================================
           STATE
        ================================================= */

        let currentUser = null;

        let selectedService = null;


        /* =================================================
           SAFE JSON RESPONSE
        ================================================= */

        async function getResponseData(response) {

            const contentType =
                response.headers.get(
                    "content-type"
                ) || "";

            if (
                contentType.includes(
                    "application/json"
                )
            ) {

                return response.json();
            }

            const text =
                await response.text();

            return {
                message:
                    text ||
                    `Request failed with status ${response.status}`
            };
        }


        /* =================================================
           LOADER
        ================================================= */

        window.addEventListener(
            "load",
            () => {

                setTimeout(
                    () => {

                        if (!loader) {
                            return;
                        }

                        loader.style.opacity = "0";
                        loader.style.visibility =
                            "hidden";

                    },
                    500
                );

            }
        );


        /* =================================================
           PARTICLES
        ================================================= */

        function createParticles() {

            if (!particles) {
                return;
            }

            particles.innerHTML = "";

            for (
                let i = 0;
                i < 35;
                i++
            ) {

                const particle =
                    document.createElement(
                        "span"
                    );

                particle.style.left =
                    `${Math.random() * 100}%`;

                particle.style.animationDuration =
                    `${10 + Math.random() * 15}s`;

                particle.style.animationDelay =
                    `${Math.random() * 10}s`;

                particles.appendChild(
                    particle
                );
            }
        }

        createParticles();


        /* =================================================
           SCROLL PROGRESS
        ================================================= */

        window.addEventListener(
            "scroll",
            () => {

                if (!progressBar) {
                    return;
                }

                const height =
                    document.documentElement
                        .scrollHeight -
                    window.innerHeight;

                const progress =
                    height > 0
                        ? (
                            window.scrollY /
                            height
                        ) * 100
                        : 0;

                progressBar.style.width =
                    `${progress}%`;

            }
        );


        /* =================================================
           STORAGE
        ================================================= */

        function getToken() {

            return localStorage.getItem(
                "risx_token"
            );
        }


        function getStoredUser() {

            const value =
                localStorage.getItem(
                    "risx_user"
                );

            if (!value) {
                return null;
            }

            try {

                return JSON.parse(value);

            } catch (error) {

                console.error(
                    "Stored user parse error:",
                    error
                );

                return null;
            }
        }


        function saveAuth(token, user) {

            if (!token || !user) {
                throw new Error(
                    "Invalid authentication data."
                );
            }

            localStorage.setItem(
                "risx_token",
                token
            );

            localStorage.setItem(
                "risx_user",
                JSON.stringify(user)
            );

            currentUser = user;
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


        /* =================================================
           NAVBAR
        ================================================= */

        function updateNavbar() {

            const loggedIn =
                Boolean(currentUser);


            if (loginButton) {

                loginButton.style.display =
                    loggedIn
                        ? "none"
                        : "inline-flex";
            }


            if (userArea) {

                userArea.style.display =
                    loggedIn
                        ? "flex"
                        : "none";
            }


            if (dashboardNav) {

                dashboardNav.style.display =
                    loggedIn
                        ? "inline"
                        : "none";
            }


            if (ordersNav) {

                ordersNav.style.display =
                    loggedIn
                        ? "inline"
                        : "none";
            }


            if (dashboard) {

                dashboard.style.display =
                    loggedIn
                        ? "block"
                        : "none";
            }


            if (ordersSection) {

                ordersSection.style.display =
                    loggedIn
                        ? "block"
                        : "none";
            }


            if (!loggedIn) {
                return;
            }


            const name =
                currentUser.name ||
                "User";


            if (navUserName) {

                navUserName.textContent =
                    name;
            }


            if (profileName) {

                profileName.textContent =
                    name;
            }


            if (profileEmail) {

                profileEmail.textContent =
                    currentUser.email || "";
            }


            if (profileRole) {

                profileRole.textContent =
                    currentUser.role ||
                    "CUSTOMER";
            }


            if (profileInitial) {

                profileInitial.textContent =
                    name.charAt(0)
                        .toUpperCase();
            }
        }


        /* =================================================
           MESSAGES
        ================================================= */

        function showMessage(
            element,
            message,
            success = false
        ) {

            if (!element) {
                return;
            }

            element.textContent =
                message;

            element.className =
                success
                    ? "auth-message message-success"
                    : "auth-message message-error";
        }


        function clearMessage(element) {

            if (!element) {
                return;
            }

            element.textContent = "";

            element.className =
                "auth-message";
        }


        function showLoginMessage(
            message,
            success = false
        ) {

            showMessage(
                loginMessage,
                message,
                success
            );
        }


        function showRegisterMessage(
            message,
            success = false
        ) {

            showMessage(
                registerMessage,
                message,
                success
            );
        }


        function showOtpMessage(
            message,
            success = false
        ) {

            showMessage(
                otpMessage,
                message,
                success
            );
        }


        function showOrderMessage(
            message,
            success = false
        ) {

            showMessage(
                orderMessage,
                message,
                success
            );
        }


        /* =================================================
           AUTH MODAL
        ================================================= */

        function openAuthModal() {

            if (!authModal) {
                return;
            }

            authModal.classList.add(
                "active"
            );

            document.body.classList.add(
                "modal-open"
            );

            showLoginForm();
        }


        function closeAuthModal() {

            if (!authModal) {
                return;
            }

            authModal.classList.remove(
                "active"
            );

            document.body.classList.remove(
                "modal-open"
            );
        }


        function showLoginForm() {

            loginFormContainer?.classList.remove(
                "hidden"
            );

            registerFormContainer?.classList.add(
                "hidden"
            );

            otpFormContainer?.classList.add(
                "hidden"
            );

            clearMessage(
                loginMessage
            );
        }


        function showRegisterForm() {

            loginFormContainer?.classList.add(
                "hidden"
            );

            registerFormContainer?.classList.remove(
                "hidden"
            );

            otpFormContainer?.classList.add(
                "hidden"
            );

            clearMessage(
                registerMessage
            );
        }


        function showOtpForm(email) {

            loginFormContainer?.classList.add(
                "hidden"
            );

            registerFormContainer?.classList.add(
                "hidden"
            );

            otpFormContainer?.classList.remove(
                "hidden"
            );


            sessionStorage.setItem(
                "risx_verification_email",
                email
            );


            if (otpEmailDisplay) {

                otpEmailDisplay.textContent =
                    `Enter the OTP sent to ${email}`;
            }


            if (otpInput) {

                otpInput.value = "";

                setTimeout(
                    () => otpInput.focus(),
                    100
                );
            }


            clearMessage(
                otpMessage
            );
        }


        /* =================================================
           AUTH EVENTS
        ================================================= */

        loginButton?.addEventListener(
            "click",
            openAuthModal
        );


        heroLoginButton?.addEventListener(
            "click",
            openAuthModal
        );


        closeAuth?.addEventListener(
            "click",
            closeAuthModal
        );


        showRegister?.addEventListener(
            "click",
            showRegisterForm
        );


        showLogin?.addEventListener(
            "click",
            showLoginForm
        );


        backToRegister?.addEventListener(
            "click",
            () => {

                sessionStorage.removeItem(
                    "risx_verification_email"
                );

                showRegisterForm();

            }
        );


        authModal?.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    authModal
                ) {

                    closeAuthModal();
                }
            }
        );


        /* =================================================
           REGISTER
        ================================================= */

        registerForm?.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const name =
                    document.getElementById(
                        "registerName"
                    )?.value
                        .trim();

                const email =
                    document.getElementById(
                        "registerEmail"
                    )?.value
                        .trim()
                        .toLowerCase();

                const password =
                    document.getElementById(
                        "registerPassword"
                    )?.value;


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


                if (
                    password.length < 6
                ) {

                    showRegisterMessage(
                        "Password must be at least 6 characters."
                    );

                    return;
                }


                const submitButton =
                    document.getElementById(
                        "registerSubmit"
                    );


                try {

                    if (submitButton) {

                        submitButton.disabled =
                            true;

                        submitButton.textContent =
                            "Creating Account...";
                    }


                    clearMessage(
                        registerMessage
                    );


                    const response =
                        await fetch(
                            `${API_BASE}/auth/register`,
                            {
                                method:
                                    "POST",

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
                        await getResponseData(
                            response
                        );


                    if (!response.ok) {

                        showRegisterMessage(
                            data.message ||
                            "Registration failed."
                        );

                        return;
                    }


                    registerForm.reset();


                    showOtpForm(
                        data.email ||
                        email
                    );


                    showToast(
                        data.message ||
                        "Verification OTP sent."
                    );


                } catch (error) {

                    console.error(
                        "Registration error:",
                        error
                    );

                    showRegisterMessage(
                        "Unable to connect to the backend. Please try again."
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


        /* =================================================
           OTP INPUT
        ================================================= */

        otpInput?.addEventListener(
            "input",
            () => {

                otpInput.value =
                    otpInput.value
                        .replace(
                            /\D/g,
                            ""
                        )
                        .slice(
                            0,
                            6
                        );

            }
        );


        /* =================================================
           VERIFY OTP
        ================================================= */

        otpForm?.addEventListener(
            "submit",
            async event => {

                event.preventDefault();


                const email =
                    sessionStorage.getItem(
                        "risx_verification_email"
                    );

                const otp =
                    otpInput?.value
                        .trim();


                if (!email) {

                    showOtpMessage(
                        "Verification session expired. Please register again."
                    );

                    return;
                }


                if (
                    !/^\d{6}$/.test(
                        otp || ""
                    )
                ) {

                    showOtpMessage(
                        "Enter a valid 6-digit OTP."
                    );

                    return;
                }


                try {

                    if (verifyOtpButton) {

                        verifyOtpButton.disabled =
                            true;

                        verifyOtpButton.textContent =
                            "Verifying...";
                    }


                    const response =
                        await fetch(
                            `${API_BASE}/auth/verify-otp`,
                            {
                                method:
                                    "POST",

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
                        await getResponseData(
                            response
                        );


                    if (!response.ok) {

                        showOtpMessage(
                            data.message ||
                            "OTP verification failed."
                        );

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


                    sessionStorage.removeItem(
                        "risx_verification_email"
                    );


                    updateNavbar();

                    closeAuthModal();

                    loadOrders();


                    showToast(
                        `Welcome, ${currentUser.name}!`
                    );


                } catch (error) {

                    console.error(
                        "OTP verification error:",
                        error
                    );

                    showOtpMessage(
                        error.message ||
                        "Unable to verify OTP."
                    );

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


        /* =================================================
           RESEND OTP
        ================================================= */

        resendOtpButton?.addEventListener(
            "click",
            async () => {

                const email =
                    sessionStorage.getItem(
                        "risx_verification_email"
                    );


                if (!email) {

                    showOtpMessage(
                        "Verification session expired. Please register again."
                    );

                    return;
                }


                try {

                    resendOtpButton.disabled =
                        true;

                    resendOtpButton.textContent =
                        "Sending...";


                    const response =
                        await fetch(
                            `${API_BASE}/auth/resend-otp`,
                            {
                                method:
                                    "POST",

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
                        await getResponseData(
                            response
                        );


                    if (!response.ok) {

                        throw new Error(
                            data.message ||
                            "Unable to resend OTP."
                        );
                    }


                    showOtpMessage(
                        data.message ||
                        "New OTP sent.",
                        true
                    );


                } catch (error) {

                    console.error(
                        "Resend OTP error:",
                        error
                    );

                    showOtpMessage(
                        error.message ||
                        "Unable to resend OTP."
                    );

                } finally {

                    resendOtpButton.disabled =
                        false;

                    resendOtpButton.textContent =
                        "Resend OTP";
                }

            }
        );


        /* =================================================
           LOGIN
        ================================================= */

        loginForm?.addEventListener(
            "submit",
            async event => {

                event.preventDefault();


                const email =
                    document.getElementById(
                        "loginEmail"
                    )?.value
                        .trim()
                        .toLowerCase();

                const password =
                    document.getElementById(
                        "loginPassword"
                    )?.value;


                if (
                    !email ||
                    !password
                ) {

                    showLoginMessage(
                        "Enter your email and password."
                    );

                    return;
                }


                const submitButton =
                    document.getElementById(
                        "loginSubmit"
                    );


                try {

                    if (submitButton) {

                        submitButton.disabled =
                            true;

                        submitButton.textContent =
                            "Logging in...";
                    }


                    clearMessage(
                        loginMessage
                    );


                    const response =
                        await fetch(
                            `${API_BASE}/auth/login`,
                            {
                                method:
                                    "POST",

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
                        await getResponseData(
                            response
                        );


                    if (!response.ok) {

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
                            "Invalid login response from backend."
                        );
                    }


                    saveAuth(
                        data.token,
                        data.user
                    );


                    loginForm.reset();

                    updateNavbar();

                    closeAuthModal();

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
                        error.message ||
                        "Unable to connect to the backend."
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


        /* =================================================
           LOGOUT
        ================================================= */

        logoutButton?.addEventListener(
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


        /* =================================================
           LOAD SERVICES
        ================================================= */

        async function loadServices() {

            if (!servicesGrid) {
                return;
            }


            servicesGrid.innerHTML = `
                <div class="loading-card">
                    Loading services...
                </div>
            `;


            try {

                const response =
                    await fetch(
                        `${API_BASE}/services`
                    );


                const data =
                    await getResponseData(
                        response
                    );


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Unable to load services."
                    );
                }


                const services =
                    Array.isArray(
                        data.services
                    )
                        ? data.services
                        : [];


                if (
                    services.length === 0
                ) {

                    servicesGrid.innerHTML = `
                        <div class="loading-card">
                            No services are available right now.
                        </div>
                    `;

                    return;
                }


                servicesGrid.innerHTML =
                    "";


                services.forEach(
                    service => {

                        const card =
                            document.createElement(
                                "article"
                            );

                        card.className =
                            "service-card";


                        const price =
                            Number(
                                service.price ||
                                0
                            );


                        card.innerHTML = `

                            <div>

                                <h3>
                                    ${escapeHTML(
                                        service.name
                                    )}
                                </h3>

                                <p>
                                    ${escapeHTML(
                                        service.description ||
                                        "Professional RISX Portal service."
                                    )}
                                </p>

                            </div>


                            <div class="service-bottom">

                                <div class="service-price">
                                    ₹${price.toFixed(2)}
                                </div>

                                <button
                                    type="button"
                                    class="order-btn"
                                >
                                    Order
                                </button>

                            </div>
                        `;


                        card.querySelector(
                            ".order-btn"
                        ).addEventListener(
                            "click",
                            () => {

                                openOrderModal(
                                    service
                                );

                            }
                        );


                        servicesGrid.appendChild(
                            card
                        );

                    }
                );


            } catch (error) {

                console.error(
                    "Services error:",
                    error
                );


                servicesGrid.innerHTML = `
                    <div class="loading-card">
                        Unable to load services.
                        <br><br>
                        ${escapeHTML(
                            error.message
                        )}
                    </div>
                `;
            }

        }


        /* =================================================
           ORDER MODAL
        ================================================= */

        function openOrderModal(service) {

            if (!currentUser) {

                openAuthModal();

                showLoginMessage(
                    "Please login before placing an order."
                );

                return;
            }


            selectedService =
                service;


            if (orderServiceName) {

                orderServiceName.textContent =
                    service.name ||
                    "";
            }


            if (orderServicePrice) {

                orderServicePrice.textContent =
                    `₹${Number(
                        service.price || 0
                    ).toFixed(2)}`;
            }


            customerName.value =
                currentUser.name || "";

            customerEmail.value =
                currentUser.email || "";

            customerMobile.value =
                "";

            customerInstagram.value =
                "";

            orderQuantity.value =
                "1";


            updateOrderTotal();

            clearMessage(
                orderMessage
            );


            orderModal?.classList.add(
                "active"
            );

            document.body.classList.add(
                "modal-open"
            );

        }


        function closeOrderModal() {

            orderModal?.classList.remove(
                "active"
            );

            document.body.classList.remove(
                "modal-open"
            );

            selectedService =
                null;

        }


        closeOrder?.addEventListener(
            "click",
            closeOrderModal
        );


        orderModal?.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    orderModal
                ) {

                    closeOrderModal();
                }

            }
        );


        /* =================================================
           ORDER TOTAL
        ================================================= */

        function updateOrderTotal() {

            if (
                !selectedService ||
                !orderQuantity ||
                !orderTotal
            ) {
                return;
            }


            let quantity =
                Number(
                    orderQuantity.value
                );


            if (
                !Number.isInteger(
                    quantity
                ) ||
                quantity < 1
            ) {

                quantity = 1;
            }


            orderQuantity.value =
                String(quantity);


            const total =
                Number(
                    selectedService.price ||
                    0
                ) *
                quantity;


            orderTotal.textContent =
                `₹${total.toFixed(2)}`;

        }


        orderQuantity?.addEventListener(
            "input",
            updateOrderTotal
        );


        /* =================================================
           CREATE ORDER
        ================================================= */

        orderForm?.addEventListener(
            "submit",
            async event => {

                event.preventDefault();


                if (
                    !currentUser ||
                    !selectedService
                ) {

                    showOrderMessage(
                        "Please login and select a service."
                    );

                    return;
                }


                const token =
                    getToken();


                if (!token) {

                    handleExpiredSession();

                    return;
                }


                const name =
                    customerName.value
                        .trim();

                const mobile =
                    customerMobile.value
                        .trim();

                const instagramUsername =
                    customerInstagram.value
                        .trim()
                        .replace(
                            /^@/,
                            ""
                        );

                const email =
                    customerEmail.value
                        .trim()
                        .toLowerCase();

                const quantity =
                    Number(
                        orderQuantity.value
                    );


                if (!name) {

                    showOrderMessage(
                        "Name is required."
                    );

                    customerName.focus();

                    return;
                }


                if (!mobile) {

                    showOrderMessage(
                        "Mobile number is required."
                    );

                    customerMobile.focus();

                    return;
                }


                if (!instagramUsername) {

                    showOrderMessage(
                        "Instagram username is required."
                    );

                    customerInstagram.focus();

                    return;
                }


                if (!email) {

                    showOrderMessage(
                        "Email address is required."
                    );

                    customerEmail.focus();

                    return;
                }


                if (
                    !Number.isInteger(
                        quantity
                    ) ||
                    quantity < 1
                ) {

                    showOrderMessage(
                        "Quantity must be at least 1."
                    );

                    return;
                }


                if (
                    typeof window.Razorpay !==
                    "function"
                ) {

                    showOrderMessage(
                        "Razorpay Checkout has not loaded. Please refresh the page."
                    );

                    return;
                }


                try {

                    confirmOrder.disabled =
                        true;

                    confirmOrder.textContent =
                        "Creating Order...";


                    clearMessage(
                        orderMessage
                    );


                    /* ================================
                       CREATE RISX ORDER

                       The uploaded backend requires
                       name, mobile, instagramUsername
                       and email for every order.
                    ================================= */

                    const orderResponse =
                        await fetch(
                            `${API_BASE}/orders`,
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

                                        serviceId:
                                            selectedService.id,

                                        quantity,

                                        customerDetails: {

                                            name,

                                            mobile,

                                            instagramUsername,

                                            email
                                        }
                                    })
                            }
                        );


                    const orderData =
                        await getResponseData(
                            orderResponse
                        );


                    if (
                        orderResponse.status ===
                        401 ||
                        orderResponse.status ===
                        403
                    ) {

                        handleExpiredSession();

                        return;
                    }


                    if (
                        !orderResponse.ok
                    ) {

                        throw new Error(
                            orderData.message ||
                            "Failed to create order."
                        );
                    }


                    const risxOrderId =
                        orderData.order?.id;


                    if (!risxOrderId) {

                        throw new Error(
                            "Backend did not return a RISX order ID."
                        );
                    }


                    /*
                       The /orders route creates a Razorpay
                       order but does not return keyId.

                       We call create-order to receive the
                       public Razorpay key required by Checkout.
                    */

                    confirmOrder.textContent =
                        "Preparing Payment...";


                    const paymentResponse =
                        await fetch(
                            `${API_BASE}/payment/create-order`,
                            {
                                method:
                                    "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        orderId:
                                            risxOrderId
                                    })
                            }
                        );


                    const paymentData =
                        await getResponseData(
                            paymentResponse
                        );


                    if (
                        !paymentResponse.ok
                    ) {

                        throw new Error(
                            paymentData.message ||
                            "Unable to prepare payment."
                        );
                    }


                    if (
                        !paymentData.keyId ||
                        !paymentData.razorpayOrderId
                    ) {

                        throw new Error(
                            "Invalid payment response from backend."
                        );
                    }


                    openRazorpayCheckout(
                        {
                            keyId:
                                paymentData.keyId,

                            razorpayOrderId:
                                paymentData
                                    .razorpayOrderId,

                            amount:
                                paymentData.amount,

                            currency:
                                paymentData.currency ||
                                "INR",

                            orderId:
                                risxOrderId,

                            name,

                            email,

                            mobile
                        },
                        token
                    );


                } catch (error) {

                    console.error(
                        "Create order error:",
                        error
                    );


                    showOrderMessage(
                        error.message ||
                        "Unable to start payment."
                    );


                    confirmOrder.disabled =
                        false;

                    confirmOrder.textContent =
                        "Continue to Payment";

                }

            }
        );


        /* =================================================
           RAZORPAY
        ================================================= */

        function openRazorpayCheckout(
            payment,
            token
        ) {

            const options = {

                key:
                    payment.keyId,

                amount:
                    payment.amount,

                currency:
                    payment.currency,

                name:
                    "RISX Portal",

                description:
                    selectedService?.name ||
                    "RISX Service",

                order_id:
                    payment.razorpayOrderId,


                prefill: {

                    name:
                        payment.name,

                    email:
                        payment.email,

                    contact:
                        payment.mobile
                },


                notes: {

                    risxOrderId:
                        String(
                            payment.orderId
                        )
                },


                theme: {

                    color:
                        "#00e5ff"
                },


                handler:
                    async response => {

                        await verifyPayment(
                            response,
                            payment.orderId,
                            token
                        );

                    },


                modal: {

                    ondismiss:
                        () => {

                            confirmOrder.disabled =
                                false;

                            confirmOrder.textContent =
                                "Continue to Payment";

                            showToast(
                                "Payment window closed."
                            );
                        }
                }
            };


            const razorpay =
                new window.Razorpay(
                    options
                );


            razorpay.on(
                "payment.failed",
                response => {

                    console.error(
                        "Razorpay payment failed:",
                        response.error
                    );


                    showOrderMessage(
                        response.error?.description ||
                        "Payment failed. Please try again."
                    );


                    confirmOrder.disabled =
                        false;

                    confirmOrder.textContent =
                        "Continue to Payment";

                }
            );


            razorpay.open();

        }


        /* =================================================
           VERIFY PAYMENT

           Uses authenticated order verification route.
        ================================================= */

        async function verifyPayment(
            paymentResponse,
            orderId,
            token
        ) {

            try {

                showToast(
                    "Payment received. Verifying..."
                );


                const response =
                    await fetch(
                        `${API_BASE}/orders/payment/verify`,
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
                                        paymentResponse
                                            .razorpay_order_id,

                                    razorpay_payment_id:
                                        paymentResponse
                                            .razorpay_payment_id,

                                    razorpay_signature:
                                        paymentResponse
                                            .razorpay_signature,

                                    orderId
                                })
                        }
                    );


                const data =
                    await getResponseData(
                        response
                    );


                if (
                    response.status === 401 ||
                    response.status === 403
                ) {

                    handleExpiredSession();

                    return;
                }


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Payment verification failed."
                    );
                }


                showToast(
                    "Payment successful! Your order is confirmed."
                );


                closeOrderModal();

                await loadOrders();


                ordersSection?.scrollIntoView(
                    {
                        behavior:
                            "smooth"
                    }
                );


            } catch (error) {

                console.error(
                    "Payment verification error:",
                    error
                );


                showOrderMessage(
                    error.message ||
                    "Payment verification failed."
                );


            } finally {

                confirmOrder.disabled =
                    false;

                confirmOrder.textContent =
                    "Continue to Payment";

            }

        }


        /* =================================================
           EXPIRED SESSION
        ================================================= */

        function handleExpiredSession() {

            clearAuth();

            updateNavbar();

            closeOrderModal();

            openAuthModal();

            showLoginMessage(
                "Your session expired. Please login again."
            );

        }


        /* =================================================
           LOAD ORDERS
        ================================================= */

        async function loadOrders() {

            if (!ordersContainer) {
                return;
            }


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
                            headers: {

                                "Authorization":
                                    `Bearer ${token}`
                            }
                        }
                    );


                const data =
                    await getResponseData(
                        response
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

                    throw new Error(
                        data.message ||
                        "Failed to load orders."
                    );
                }


                renderOrders(
                    Array.isArray(
                        data.orders
                    )
                        ? data.orders
                        : []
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


        /* =================================================
           RENDER ORDERS
        ================================================= */

        function renderOrders(orders) {

            if (!ordersContainer) {
                return;
            }


            if (
                orders.length === 0
            ) {

                ordersContainer.innerHTML = `
                    <div class="glass empty-orders">
                        <p>
                            You have not placed any orders yet.
                        </p>
                    </div>
                `;

                return;
            }


            ordersContainer.innerHTML =
                "";


            orders.forEach(
                order => {

                    const card =
                        document.createElement(
                            "article"
                        );

                    card.className =
                        "order-card";


                    const status =
                        String(
                            order.status ||
                            "PENDING"
                        );

                    const normalizedStatus =
                        status
                            .toLowerCase();


                    const serviceName =
                        order.service?.name ||
                        "Unknown Service";


                    const total =
                        Number(
                            order.totalAmount ||
                            0
                        );


                    const paymentStatus =
                        order.payment?.status ||
                        "PENDING";


                    const date =
                        order.createdAt
                            ? new Date(
                                order.createdAt
                            ).toLocaleString(
                                "en-IN"
                            )
                            : "Unknown";


                    card.innerHTML = `

                        <div class="order-top">

                            <div>

                                <div class="order-number">
                                    ${escapeHTML(
                                        order.orderNumber ||
                                        `Order #${order.id}`
                                    )}
                                </div>

                                <div class="order-date">
                                    ${escapeHTML(
                                        date
                                    )}
                                </div>

                            </div>


                            <span
                                class="status status-${escapeHTML(
                                    normalizedStatus
                                )}"
                            >
                                ${escapeHTML(
                                    status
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
                                        String(
                                            order.quantity ||
                                            1
                                        )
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

                            <span>
                                Total
                            </span>

                            <div class="order-total">
                                ₹${total.toFixed(2)}
                            </div>

                        </div>
                    `;


                    ordersContainer.appendChild(
                        card
                    );

                }
            );

        }


        /* =================================================
           ORDER EVENTS
        ================================================= */

        refreshOrders?.addEventListener(
            "click",
            loadOrders
        );


        dashboardOrdersButton?.addEventListener(
            "click",
            () => {

                ordersSection?.scrollIntoView(
                    {
                        behavior:
                            "smooth"
                    }
                );

                loadOrders();

            }
        );


        /* =================================================
           ESCAPE HTML
        ================================================= */

        function escapeHTML(value) {

            const element =
                document.createElement(
                    "div"
                );

            element.textContent =
                String(
                    value ?? ""
                );

            return element.innerHTML;

        }


        /* =================================================
           TOAST
        ================================================= */

        function showToast(message) {

            const oldToast =
                document.getElementById(
                    "risxToast"
                );

            oldToast?.remove();


            const toast =
                document.createElement(
                    "div"
                );


            toast.id =
                "risxToast";

            toast.textContent =
                message;


            document.body.appendChild(
                toast
            );


            setTimeout(
                () => {

                    toast.remove();

                },
                3000
            );

        }


        /* =================================================
           RESTORE SESSION
        ================================================= */

        async function restoreSession() {

            const token =
                getToken();

            const storedUser =
                getStoredUser();


            if (
                !token ||
                !storedUser
            ) {

                currentUser = null;

                updateNavbar();

                return;
            }


            currentUser =
                storedUser;

            updateNavbar();


            try {

                const response =
                    await fetch(
                        `${API_BASE}/auth/me`,
                        {
                            headers: {

                                "Authorization":
                                    `Bearer ${token}`
                            }
                        }
                    );


                const data =
                    await getResponseData(
                        response
                    );


                if (
                    response.status === 401 ||
                    response.status === 403
                ) {

                    clearAuth();

                    updateNavbar();

                    return;
                }


                if (
                    !response.ok ||
                    !data.user
                ) {

                    console.warn(
                        "Session could not be verified."
                    );

                    return;
                }


                currentUser =
                    data.user;


                localStorage.setItem(
                    "risx_user",
                    JSON.stringify(
                        currentUser
                    )
                );


                updateNavbar();

                loadOrders();


            } catch (error) {

                console.error(
                    "Session restore error:",
                    error
                );

            }

        }


        /* =================================================
           INITIALIZATION
        ================================================= */

        document.getElementById(
            "currentYear"
        ).textContent =
            String(
                new Date().getFullYear()
            );


        updateNavbar();

        loadServices();

        restoreSession();


        console.log(
            "%cRISX PORTAL",
            "color:#00E5FF;font-size:24px;font-weight:bold;"
        );

        console.log(
            "%cFrontend initialized successfully",
            "color:#8B5CF6;font-size:14px;"
        );

    }
);

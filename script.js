/*
|--------------------------------------------------------------------------
| RISX GTI FRONTEND
|--------------------------------------------------------------------------
| OTP verification has been completely removed.
|--------------------------------------------------------------------------
*/


/* =========================================================
   CONFIG
========================================================= */

const API_BASE =
    "https://risxportal-backend.onrender.com/api";


/* =========================================================
   GLOBAL STATE
========================================================= */

let currentUser = null;
let currentService = null;
let services = [];
let currentQuantity = 1;


/* =========================================================
   DOM READY
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    initializeLoader();

    initializeNavigation();

    initializeParticles();

    initializeScrollProgress();

    initializeMouseGlow();

    initializeRevealAnimations();

    initializeAuth();

    initializeOrderSystem();

    loadServices();

    restoreSession();

});


/* =========================================================
   LOADER
========================================================= */

function initializeLoader() {

    const loader =
        document.getElementById("loader");

    if (!loader) return;

    window.addEventListener("load", () => {

        setTimeout(() => {

            loader.style.opacity = "0";

            setTimeout(() => {
                loader.style.display = "none";
            }, 500);

        }, 500);

    });

}


/* =========================================================
   NAVIGATION
========================================================= */

function initializeNavigation() {

    const navbar =
        document.getElementById("navbar");

    const menuToggle =
        document.getElementById("menuToggle");

    const nav =
        document.getElementById("mainNav");


    window.addEventListener("scroll", () => {

        if (!navbar) return;

        if (window.scrollY > 30) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }

    });


    if (menuToggle && nav) {

        menuToggle.addEventListener(
            "click",
            () => {
                nav.classList.toggle("active");
            }
        );

    }


    if (nav) {

        nav.querySelectorAll("a")
            .forEach(link => {

                link.addEventListener(
                    "click",
                    () => {
                        nav.classList.remove("active");
                    }
                );

            });

    }

}


/* =========================================================
   PARTICLES
========================================================= */

function initializeParticles() {

    const container =
        document.getElementById("particles");

    if (!container) return;

    for (let i = 0; i < 60; i++) {

        const particle =
            document.createElement("div");

        particle.className = "particle";

        particle.style.left =
            `${Math.random() * 100}%`;

        particle.style.animationDuration =
            `${8 + Math.random() * 15}s`;

        particle.style.animationDelay =
            `${Math.random() * 10}s`;

        particle.style.opacity =
            `${0.15 + Math.random() * 0.35}`;

        container.appendChild(particle);

    }

}


/* =========================================================
   SCROLL PROGRESS
========================================================= */

function initializeScrollProgress() {

    const progress =
        document.getElementById("progressBar");

    if (!progress) return;

    window.addEventListener(
        "scroll",
        () => {

            const scrollTop =
                window.scrollY;

            const height =
                document.documentElement.scrollHeight -
                window.innerHeight;

            const percentage =
                height > 0
                    ? (scrollTop / height) * 100
                    : 0;

            progress.style.width =
                `${percentage}%`;

        }
    );

}


/* =========================================================
   MOUSE GLOW
========================================================= */

function initializeMouseGlow() {

    const glow =
        document.querySelector(".mouse-glow");

    if (!glow) return;

    document.addEventListener(
        "mousemove",
        event => {

            glow.style.left =
                `${event.clientX}px`;

            glow.style.top =
                `${event.clientY}px`;

        }
    );

}


/* =========================================================
   REVEAL ANIMATIONS
========================================================= */

function initializeRevealAnimations() {

    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "visible"
                        );

                        observer.unobserve(
                            entry.target
                        );

                    }

                });

            },
            {
                threshold: 0.1
            }
        );


    document
        .querySelectorAll(".reveal")
        .forEach(element => {

            observer.observe(element);

        });

}


/* =========================================================
   AUTH
========================================================= */

function initializeAuth() {

    const loginButton =
        document.getElementById("loginButton");

    const heroLoginButton =
        document.getElementById(
            "heroLoginButton"
        );

    const authModal =
        document.getElementById("authModal");

    const closeButton =
        document.getElementById(
            "authModalClose"
        );

    const showRegister =
        document.getElementById(
            "showRegister"
        );

    const showLogin =
        document.getElementById(
            "showLogin"
        );

    const loginForm =
        document.getElementById(
            "loginForm"
        );

    const registerForm =
        document.getElementById(
            "registerForm"
        );


    if (loginButton) {

        loginButton.addEventListener(
            "click",
            openLogin
        );

    }


    if (heroLoginButton) {

        heroLoginButton.addEventListener(
            "click",
            openLogin
        );

    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closeAuthModal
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


    if (loginForm) {

        loginForm.addEventListener(
            "submit",
            handleLogin
        );

    }


    if (registerForm) {

        registerForm.addEventListener(
            "submit",
            handleRegister
        );

    }


    const profileButton =
        document.getElementById(
            "profileButton"
        );

    if (profileButton) {

        profileButton.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                const dropdown =
                    document.getElementById(
                        "profileDropdown"
                    );

                if (dropdown) {
                    dropdown.classList.toggle(
                        "hidden"
                    );
                }

            }
        );

    }


    const logoutButton =
        document.getElementById(
            "logoutButton"
        );

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            logout
        );

    }


    const myOrdersButton =
        document.getElementById(
            "myOrdersButton"
        );

    if (myOrdersButton) {

        myOrdersButton.addEventListener(
            "click",
            () => {

                const dropdown =
                    document.getElementById(
                        "profileDropdown"
                    );

                if (dropdown) {
                    dropdown.classList.add(
                        "hidden"
                    );
                }

                showMyOrders();

            }
        );

    }


    document.addEventListener(
        "click",
        () => {

            const dropdown =
                document.getElementById(
                    "profileDropdown"
                );

            if (dropdown) {
                dropdown.classList.add(
                    "hidden"
                );
            }

        }
    );

}


/* =========================================================
   OPEN LOGIN
========================================================= */

function openLogin() {

    const modal =
        document.getElementById("authModal");

    if (!modal) return;

    showLoginForm();

    modal.classList.add("active");

    document.body.classList.add(
        "modal-open"
    );

}


/* =========================================================
   CLOSE LOGIN MODAL
========================================================= */

function closeAuthModal() {

    const modal =
        document.getElementById("authModal");

    if (!modal) return;

    modal.classList.remove("active");

    document.body.classList.remove(
        "modal-open"
    );

}


/* =========================================================
   SHOW LOGIN
========================================================= */

function showLoginForm() {

    const login =
        document.getElementById(
            "loginFormContainer"
        );

    const register =
        document.getElementById(
            "registerFormContainer"
        );

    if (login) {
        login.classList.remove("hidden");
    }

    if (register) {
        register.classList.add("hidden");
    }

}


/* =========================================================
   SHOW REGISTER
========================================================= */

function showRegisterForm() {

    const login =
        document.getElementById(
            "loginFormContainer"
        );

    const register =
        document.getElementById(
            "registerFormContainer"
        );

    if (login) {
        login.classList.add("hidden");
    }

    if (register) {
        register.classList.remove("hidden");
    }

}


/* =========================================================
   REGISTER
========================================================= */

async function handleRegister(event) {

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
            .trim();

    const password =
        document
            .getElementById("registerPassword")
            ?.value;


    if (!name || !email || !password) {

        showNotification(
            "Please fill in all fields.",
            "error"
        );

        return;
    }


    if (password.length < 6) {

        showNotification(
            "Password must be at least 6 characters.",
            "error"
        );

        return;
    }


    const button =
        document.getElementById(
            "registerSubmit"
        );

    setButtonLoading(
        button,
        true,
        "Creating Account..."
    );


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

            throw new Error(
                data.message ||
                "Registration failed."
            );

        }


        /*
         * OTP IS COMPLETELY REMOVED.
         *
         * Backend now returns token + user
         * immediately after registration.
         */

        saveSession(
            data.token,
            data.user
        );


        closeAuthModal();


        event.target.reset();


        showNotification(
            "Account created successfully!",
            "success"
        );


        updateAuthUI();


    } catch (error) {

        console.error(
            "Registration error:",
            error
        );

        showNotification(
            error.message ||
            "Unable to create account.",
            "error"
        );

    } finally {

        setButtonLoading(
            button,
            false,
            "Create Account"
        );

    }

}


/* =========================================================
   LOGIN
========================================================= */

async function handleLogin(event) {

    event.preventDefault();

    const email =
        document
            .getElementById("loginEmail")
            ?.value
            .trim();

    const password =
        document
            .getElementById("loginPassword")
            ?.value;


    if (!email || !password) {

        showNotification(
            "Please enter email and password.",
            "error"
        );

        return;
    }


    const button =
        document.getElementById(
            "loginSubmit"
        );

    setButtonLoading(
        button,
        true,
        "Logging in..."
    );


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

            throw new Error(
                data.message ||
                "Login failed."
            );

        }


        saveSession(
            data.token,
            data.user
        );


        closeAuthModal();


        event.target.reset();


        showNotification(
            "Login successful!",
            "success"
        );


        updateAuthUI();


    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        showNotification(
            error.message ||
            "Unable to login.",
            "error"
        );

    } finally {

        setButtonLoading(
            button,
            false,
            "Login"
        );

    }

}


/* =========================================================
   SAVE SESSION
========================================================= */

function saveSession(token, user) {

    if (!token || !user) {
        return;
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


/* =========================================================
   RESTORE SESSION
========================================================= */

async function restoreSession() {

    const token =
        localStorage.getItem(
            "risx_token"
        );

    const savedUser =
        localStorage.getItem(
            "risx_user"
        );


    if (!token) {

        updateAuthUI();

        return;

    }


    if (savedUser) {

        try {

            currentUser =
                JSON.parse(savedUser);

        } catch {

            currentUser = null;

        }

    }


    try {

        const response =
            await fetch(
                `${API_BASE}/auth/me`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                "Session expired."
            );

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

        }


    } catch (error) {

        console.warn(
            "Session restore failed:",
            error
        );

        clearSession();

    }


    updateAuthUI();

}


/* =========================================================
   UPDATE AUTH UI
========================================================= */

function updateAuthUI() {

    const loggedOutArea =
        document.getElementById(
            "loggedOutArea"
        );

    const loggedInArea =
        document.getElementById(
            "loggedInArea"
        );


    if (!currentUser) {

        if (loggedOutArea) {
            loggedOutArea.classList.remove(
                "hidden"
            );
        }

        if (loggedInArea) {
            loggedInArea.classList.add(
                "hidden"
            );
        }

        return;

    }


    if (loggedOutArea) {
        loggedOutArea.classList.add(
            "hidden"
        );
    }

    if (loggedInArea) {
        loggedInArea.classList.remove(
            "hidden"
        );
    }


    const name =
        currentUser.name ||
        "User";

    const email =
        currentUser.email ||
        "";


    const profileName =
        document.getElementById(
            "profileName"
        );

    const profileAvatar =
        document.getElementById(
            "profileAvatar"
        );

    const dropdownName =
        document.getElementById(
            "dropdownName"
        );

    const dropdownEmail =
        document.getElementById(
            "dropdownEmail"
        );


    if (profileName) {
        profileName.textContent = name;
    }

    if (profileAvatar) {
        profileAvatar.textContent =
            name
                .charAt(0)
                .toUpperCase();
    }

    if (dropdownName) {
        dropdownName.textContent = name;
    }

    if (dropdownEmail) {
        dropdownEmail.textContent = email;
    }

}


/* =========================================================
   LOGOUT
========================================================= */

function logout() {

    clearSession();

    updateAuthUI();

    showNotification(
        "Logged out successfully.",
        "success"
    );

}


/* =========================================================
   CLEAR SESSION
========================================================= */

function clearSession() {

    localStorage.removeItem(
        "risx_token"
    );

    localStorage.removeItem(
        "risx_user"
    );

    currentUser = null;

}


/* =========================================================
   LOAD SERVICES
========================================================= */

async function loadServices() {

    const grid =
        document.getElementById(
            "servicesGrid"
        );

    if (!grid) return;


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
                "Unable to load services."
            );

        }


        /*
         * Backend may return either:
         *
         * { services: [...] }
         *
         * or directly [...]
         */

        services =
            Array.isArray(data)
                ? data
                : data.services || [];


        renderServices();


    } catch (error) {

        console.error(
            "Services error:",
            error
        );


        grid.innerHTML = `
            <div class="service-loading">
                <p>
                    Unable to load services.
                </p>
                <button
                    class="btn secondary-btn"
                    onclick="loadServices()"
                    style="margin-top:15px"
                >
                    Try Again
                </button>
            </div>
        `;

    }

}


/* =========================================================
   RENDER SERVICES
========================================================= */

function renderServices() {

    const grid =
        document.getElementById(
            "servicesGrid"
        );

    if (!grid) return;


    if (!services.length) {

        grid.innerHTML = `
            <div class="service-loading">
                <p>No services available right now.</p>
            </div>
        `;

        return;

    }


    grid.innerHTML =
        services.map(
            service => {

                const price =
                    Number(
                        service.price || 0
                    );


                return `
                    <article
                        class="service-card reveal"
                    >

                        <div class="service-icon">
                            ⚡
                        </div>

                        <h3>
                            ${escapeHtml(
                                service.name ||
                                "Service"
                            )}
                        </h3>

                        <p>
                            ${escapeHtml(
                                service.description ||
                                "Professional digital service."
                            )}
                        </p>

                        <div class="service-bottom">

                            <div class="service-price">
                                ₹${price.toFixed(2)}
                            </div>

                            <button
                                class="order-service-btn"
                                onclick="openOrderModal(${service.id})"
                            >
                                Order Now
                            </button>

                        </div>

                    </article>
                `;

            }
        )
        .join("");


    document
        .querySelectorAll(
            "#servicesGrid .reveal"
        )
        .forEach(element => {

            setTimeout(() => {
                element.classList.add(
                    "visible"
                );
            }, 50);

        });

}


/* =========================================================
   ORDER SYSTEM
========================================================= */

function initializeOrderSystem() {

    const orderModal =
        document.getElementById(
            "orderModal"
        );

    const closeButton =
        document.getElementById(
            "orderModalClose"
        );

    const orderForm =
        document.getElementById(
            "orderForm"
        );

    const minus =
        document.getElementById(
            "quantityMinus"
        );

    const plus =
        document.getElementById(
            "quantityPlus"
        );


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closeOrderModal
        );

    }


    if (orderModal) {

        orderModal.addEventListener(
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

    }


    if (orderForm) {

        orderForm.addEventListener(
            "submit",
            handleOrderSubmit
        );

    }


    if (minus) {

        minus.addEventListener(
            "click",
            () => {

                if (currentQuantity > 1) {

                    currentQuantity--;

                    updateOrderTotal();

                }

            }
        );

    }


    if (plus) {

        plus.addEventListener(
            "click",
            () => {

                if (currentQuantity < 10) {

                    currentQuantity++;

                    updateOrderTotal();

                }

            }
        );

    }

}


/* =========================================================
   OPEN ORDER MODAL
========================================================= */

function openOrderModal(serviceId) {

    if (!currentUser) {

        showNotification(
            "Please login before placing an order.",
            "error"
        );

        openLogin();

        return;

    }


    currentService =
        services.find(
            service =>
                Number(service.id) ===
                Number(serviceId)
        );


    if (!currentService) {

        showNotification(
            "Service not found.",
            "error"
        );

        return;

    }


    currentQuantity = 1;


    const modal =
        document.getElementById(
            "orderModal"
        );

    const name =
        document.getElementById(
            "orderServiceName"
        );

    const description =
        document.getElementById(
            "orderServiceDescription"
        );

    const price =
        document.getElementById(
            "orderServicePrice"
        );

    const quantity =
        document.getElementById(
            "orderQuantity"
        );


    if (name) {
        name.textContent =
            currentService.name;
    }

    if (description) {
        description.textContent =
            currentService.description ||
            "Complete the details below.";
    }

    if (price) {

        price.textContent =
            `₹${Number(
                currentService.price || 0
            ).toFixed(2)}`;

    }

    if (quantity) {
        quantity.value = 1;
    }


    /*
     * Pre-fill customer name/email
     * from logged-in account.
     */

    const customerName =
        document.getElementById(
            "customerName"
        );

    const customerEmail =
        document.getElementById(
            "customerEmail"
        );


    if (customerName) {

        customerName.value =
            currentUser.name || "";

    }

    if (customerEmail) {

        customerEmail.value =
            currentUser.email || "";

    }


    updateOrderTotal();


    if (modal) {

        modal.classList.add(
            "active"
        );

        document.body.classList.add(
            "modal-open"
        );

    }

}


/* =========================================================
   CLOSE ORDER MODAL
========================================================= */

function closeOrderModal() {

    const modal =
        document.getElementById(
            "orderModal"
        );

    if (!modal) return;

    modal.classList.remove(
        "active"
    );

    document.body.classList.remove(
        "modal-open"
    );

    currentService = null;

}


/* =========================================================
   UPDATE ORDER TOTAL
========================================================= */

function updateOrderTotal() {

    if (!currentService) return;


    const price =
        Number(
            currentService.price || 0
        );


    const total =
        price * currentQuantity;


    const totalElement =
        document.getElementById(
            "orderTotal"
        );


    const quantityElement =
        document.getElementById(
            "orderQuantity"
        );


    if (totalElement) {

        totalElement.textContent =
            `₹${total.toFixed(2)}`;

    }


    if (quantityElement) {

        quantityElement.value =
            currentQuantity;

    }

}


/* =========================================================
   SUBMIT ORDER
========================================================= */

async function handleOrderSubmit(event) {

    event.preventDefault();


    if (!currentUser) {

        closeOrderModal();

        openLogin();

        return;

    }


    if (!currentService) {

        showNotification(
            "Please select a service.",
            "error"
        );

        return;

    }


    const customerDetails = {

        name:
            document
                .getElementById(
                    "customerName"
                )
                .value
                .trim(),

        mobile:
            document
                .getElementById(
                    "customerMobile"
                )
                .value
                .trim(),

        instagramUsername:
            document
                .getElementById(
                    "customerInstagram"
                )
                .value
                .trim(),

        email:
            document
                .getElementById(
                    "customerEmail"
                )
                .value
                .trim()

    };


    if (
        !customerDetails.name ||
        !customerDetails.mobile ||
        !customerDetails.instagramUsername ||
        !customerDetails.email
    ) {

        showNotification(
            "Please fill in all customer details.",
            "error"
        );

        return;

    }


    const token =
        localStorage.getItem(
            "risx_token"
        );


    if (!token) {

        showNotification(
            "Your login session has expired.",
            "error"
        );

        clearSession();

        openLogin();

        return;

    }


    const button =
        document.getElementById(
            "payButton"
        );


    setButtonLoading(
        button,
        true,
        "Creating Order..."
    );


    try {

        /*
         * STEP 1
         * Create RISX order.
         */

        const orderResponse =
            await fetch(
                `${API_BASE}/orders`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`
                    },

                    body: JSON.stringify({

                        serviceId:
                            currentService.id,

                        quantity:
                            currentQuantity,

                        customerDetails

                    })

                }
            );


        const orderData =
            await orderResponse.json();


        if (!orderResponse.ok) {

            if (
                orderResponse.status === 401
            ) {

                clearSession();

                updateAuthUI();

                throw new Error(
                    "Your login session has expired."
                );

            }

            throw new Error(
                orderData.message ||
                "Unable to create order."
            );

        }


        const risxOrder =
            orderData.order;


        if (!risxOrder) {

            throw new Error(
                "Backend did not return an order."
            );

        }


        /*
         * STEP 2
         *
         * Current backend's /orders endpoint
         * doesn't return keyId.
         *
         * Therefore we use /payment/create-order
         * to obtain the Razorpay checkout details.
         */

        const paymentResponse =
            await fetch(
                `${API_BASE}/payment/create-order`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        orderId:
                            risxOrder.id
                    })

                }
            );


        const paymentData =
            await paymentResponse.json();


        if (!paymentResponse.ok) {

            throw new Error(
                paymentData.message ||
                "Unable to initialize payment."
            );

        }


        /*
         * STEP 3
         * Open Razorpay.
         */

        openRazorpayCheckout({
            key:
                paymentData.keyId,

            razorpayOrderId:
                paymentData.razorpayOrderId,

            amount:
                paymentData.amount,

            currency:
                paymentData.currency,

            risxOrderId:
                risxOrder.id,

            customerDetails
        });


    } catch (error) {

        console.error(
            "Order/payment error:",
            error
        );

        showNotification(
            error.message ||
            "Unable to process order.",
            "error"
        );

    } finally {

        setButtonLoading(
            button,
            false,
            "Continue to Payment"
        );

    }

}


/* =========================================================
   RAZORPAY
========================================================= */

function openRazorpayCheckout(options) {

    if (
        typeof Razorpay ===
        "undefined"
    ) {

        showNotification(
            "Razorpay failed to load. Please refresh the page.",
            "error"
        );

        return;

    }


    const checkoutOptions = {

        key:
            options.key,

        amount:
            Number(options.amount),

        currency:
            options.currency ||
            "INR",

        name:
            "RISX GTI",

        description:
            "RISX GTI Service",

        order_id:
            options.razorpayOrderId,


        prefill: {

            name:
                options.customerDetails.name,

            email:
                options.customerDetails.email,

            contact:
                options.customerDetails.mobile

        },


        theme: {

            color:
                "#00e5ff"

        },


        handler:
            async function (
                response
            ) {

                await verifyPayment({

                    razorpay_order_id:
                        response.razorpay_order_id,

                    razorpay_payment_id:
                        response.razorpay_payment_id,

                    razorpay_signature:
                        response.razorpay_signature,

                    orderId:
                        options.risxOrderId

                });

            },


        modal: {

            ondismiss:
                function () {

                    showNotification(
                        "Payment window closed.",
                        "error"
                    );

                }

        }

    };


    const razorpay =
        new Razorpay(
            checkoutOptions
        );


    razorpay.on(
        "payment.failed",
        function (
            response
        ) {

            console.error(
                "Razorpay payment failed:",
                response.error
            );

            showNotification(
                response.error?.description ||
                "Payment failed.",
                "error"
            );

        }
    );


    razorpay.open();

}


/* =========================================================
   VERIFY PAYMENT
========================================================= */

async function verifyPayment(
    paymentData
) {

    const token =
        localStorage.getItem(
            "risx_token"
        );


    if (!token) {

        showNotification(
            "Please login again.",
            "error"
        );

        return;

    }


    try {

        showNotification(
            "Verifying payment...",
            "success"
        );


        const response =
            await fetch(
                `${API_BASE}/orders/payment/verify`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`
                    },

                    body: JSON.stringify(
                        paymentData
                    )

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


        closeOrderModal();


        showNotification(
            "Payment successful! Your order has been placed.",
            "success"
        );


        await showMyOrders();


    } catch (error) {

        console.error(
            "Payment verification error:",
            error
        );

        showNotification(
            error.message ||
            "Unable to verify payment.",
            "error"
        );

    }

}


/* =========================================================
   MY ORDERS
========================================================= */

async function showMyOrders() {

    if (!currentUser) {

        openLogin();

        return;

    }


    const section =
        document.getElementById(
            "orders"
        );


    if (section) {

        section.classList.remove(
            "hidden"
        );

        section.scrollIntoView({
            behavior: "smooth"
        });

    }


    await loadMyOrders();

}


/* =========================================================
   LOAD MY ORDERS
========================================================= */

async function loadMyOrders() {

    const container =
        document.getElementById(
            "ordersContainer"
        );


    if (!container) return;


    const token =
        localStorage.getItem(
            "risx_token"
        );


    if (!token) {

        container.innerHTML = `
            <div class="loading-box">
                Please login to view your orders.
            </div>
        `;

        return;

    }


    container.innerHTML = `
        <div class="loading-box">
            Loading orders...
        </div>
    `;


    try {

        const response =
            await fetch(
                `${API_BASE}/orders/my`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            if (
                response.status === 401
            ) {

                clearSession();

                updateAuthUI();

            }

            throw new Error(
                data.message ||
                "Unable to load orders."
            );

        }


        const orders =
            Array.isArray(data)
                ? data
                : data.orders || [];


        renderOrders(orders);


    } catch (error) {

        console.error(
            "Orders error:",
            error
        );

        container.innerHTML = `
            <div class="loading-box">
                ${escapeHtml(
                    error.message ||
                    "Unable to load orders."
                )}
            </div>
        `;

    }

}


/* =========================================================
   RENDER ORDERS
========================================================= */

function renderOrders(orders) {

    const container =
        document.getElementById(
            "ordersContainer"
        );


    if (!container) return;


    if (!orders.length) {

        container.innerHTML = `
            <div class="loading-box">
                You don't have any orders yet.
            </div>
        `;

        return;

    }


    container.innerHTML =
        orders
            .map(order => {

                const status =
                    String(
                        order.status ||
                        "PENDING"
                    )
                    .toLowerCase();


                const statusClass =
                    status === "completed"
                        ? "status-completed"
                        : status === "cancelled"
                            ? "status-cancelled"
                            : "";


                const serviceName =
                    order.service?.name ||
                    "Service";


                const amount =
                    Number(
                        order.totalAmount ||
                        0
                    );


                const date =
                    order.createdAt
                        ? new Date(
                            order.createdAt
                        ).toLocaleString()
                        : "";


                return `
                    <article class="order-card">

                        <div class="order-top">

                            <div>

                                <div class="order-number">
                                    ${escapeHtml(
                                        order.orderNumber ||
                                        `#${order.id}`
                                    )}
                                </div>

                                <div class="order-service">
                                    ${escapeHtml(
                                        serviceName
                                    )}
                                </div>

                                <div class="order-date">
                                    ${escapeHtml(
                                        date
                                    )}
                                </div>

                            </div>


                            <div
                                class="order-status ${statusClass}"
                            >
                                ${escapeHtml(
                                    String(
                                        order.status ||
                                        "PENDING"
                                    )
                                )}
                            </div>

                        </div>


                        <div class="order-bottom">

                            <span>
                                Quantity:
                                ${Number(
                                    order.quantity ||
                                    1
                                )}
                            </span>

                            <strong>
                                ₹${amount.toFixed(2)}
                            </strong>

                        </div>

                    </article>
                `;

            })
            .join("");

}


/* =========================================================
   BUTTON LOADING
========================================================= */

function setButtonLoading(
    button,
    loading,
    text
) {

    if (!button) return;


    if (loading) {

        button.disabled = true;

        button.dataset.originalText =
            button.textContent;

        button.textContent = text;

    } else {

        button.disabled = false;

        button.textContent =
            text ||
            button.dataset.originalText ||
            button.textContent;

    }

}


/* =========================================================
   NOTIFICATION
========================================================= */

let notificationTimer = null;

function showNotification(
    message,
    type = "success"
) {

    const notification =
        document.getElementById(
            "notification"
        );

    const messageElement =
        document.getElementById(
            "notificationMessage"
        );


    if (!notification ||
        !messageElement) {

        alert(message);

        return;

    }


    messageElement.textContent =
        message;


    notification.classList.remove(
        "success",
        "error"
    );

    notification.classList.add(
        type
    );

    notification.classList.add(
        "show"
    );


    clearTimeout(
        notificationTimer
    );


    notificationTimer =
        setTimeout(() => {

            notification.classList.remove(
                "show"
            );

        }, 4000);

}


/* =========================================================
   HTML ESCAPE
========================================================= */

function escapeHtml(value) {

    return String(
        value ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   GLOBAL FUNCTIONS
========================================================= */

window.openOrderModal =
    openOrderModal;

window.loadServices =
    loadServices;

window.showMyOrders =
    showMyOrders;

window.logout =
    logout;
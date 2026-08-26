"use strict";

/* =========================================================
RISX GTI FRONTEND
Production API
========================================================= */

const API_BASE =
"https://risxportal-backend.onrender.com/api";

/* =========================================================
STATE
========================================================= */

let currentUser = null;
let selectedService = null;
let pendingRegistrationEmail = "";
let pendingRegistrationPassword = "";
let pendingRegistrationName = "";

/* =========================================================
DOM HELPERS
========================================================= */

const $ = (id) => document.getElementById(id);

function show(element) {
if (element) element.style.display = "";
}

function hide(element) {
if (element) element.style.display = "none";
}

function showModal(element) {
if (element) element.classList.add("show");
}

function hideModal(element) {
if (element) element.classList.remove("show");
}

function setMessage(element, message, success = false) {
if (!element) return;

```
element.textContent = message || "";
element.style.color = success ? "#6ee7a1" : "#ff8d98";
```

}

function formatPrice(value) {
const number = Number(value);

```
if (!Number.isFinite(number)) {
    return "₹0";
}

return `₹${number.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
})}`;
```

}

async function apiRequest(endpoint, options = {}) {

```
const token = localStorage.getItem("risx_token");

const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
};

if (token) {
    headers.Authorization = `Bearer ${token}`;
}

const response = await fetch(
    `${API_BASE}${endpoint}`,
    {
        ...options,
        headers
    }
);

let data = {};

try {
    data = await response.json();
} catch {
    data = {};
}

if (!response.ok) {

    const error = new Error(
        data.message ||
        data.error ||
        `Request failed with status ${response.status}`
    );

    error.status = response.status;
    error.data = data;

    throw error;
}

return data;
```

}

/* =========================================================
LOADER
========================================================= */

window.addEventListener("load", () => {

```
setTimeout(() => {

    const loader = $("loader");

    if (loader) {
        loader.classList.add("hidden");
    }

}, 500);
```

});

/* =========================================================
SCROLL PROGRESS
========================================================= */

window.addEventListener("scroll", () => {

```
const progress = $("progressBar");

if (!progress) return;

const scrollTop =
    window.scrollY;

const height =
    document.documentElement.scrollHeight -
    window.innerHeight;

const percent =
    height > 0
        ? (scrollTop / height) * 100
        : 0;

progress.style.width =
    `${percent}%`;
```

});

/* =========================================================
MOBILE MENU
========================================================= */

$("mobileMenuButton")?.addEventListener(
"click",
() => {

```
    $("navLinks")?.classList.toggle("open");

}
```

);

document.querySelectorAll(".nav-links a").forEach(link => {

```
link.addEventListener("click", () => {

    $("navLinks")?.classList.remove("open");

});
```

});

/* =========================================================
AUTH UI
========================================================= */

function openAuth() {

```
showModal($("authModal"));

showLoginView();
```

}

function closeAuth() {

```
hideModal($("authModal"));
```

}

function showLoginView() {

```
show($("loginFormContainer"));

hide($("registerFormContainer"));

hide($("otpFormContainer"));
```

}

function showRegisterView() {

```
hide($("loginFormContainer"));

show($("registerFormContainer"));

hide($("otpFormContainer"));
```

}

function showOtpView(email) {

```
hide($("loginFormContainer"));

hide($("registerFormContainer"));

show($("otpFormContainer"));

if ($("otpEmailDisplay")) {
    $("otpEmailDisplay").textContent =
        email;
}

$("otpInput")?.focus();
```

}

$("loginButton")?.addEventListener(
"click",
openAuth
);

$("closeAuth")?.addEventListener(
"click",
closeAuth
);

$("showRegister")?.addEventListener(
"click",
() => {

```
    $("registerMessage").textContent = "";

    showRegisterView();

}
```

);

$("showLogin")?.addEventListener(
"click",
() => {

```
    $("loginMessage").textContent = "";

    showLoginView();

}
```

);

$("backToRegister")?.addEventListener(
"click",
() => {

```
    showRegisterView();

}
```

);

/* =========================================================
REGISTER
========================================================= */

$("registerForm")?.addEventListener(
"submit",
async (event) => {

```
    event.preventDefault();

    const button =
        $("registerSubmit");

    const name =
        $("registerName").value.trim();

    const email =
        $("registerEmail").value.trim();

    const password =
        $("registerPassword").value;

    setMessage(
        $("registerMessage"),
        ""
    );

    if (!name) {
        setMessage(
            $("registerMessage"),
            "Please enter your name."
        );
        return;
    }

    if (!email) {
        setMessage(
            $("registerMessage"),
            "Please enter your email."
        );
        return;
    }

    if (password.length < 6) {
        setMessage(
            $("registerMessage"),
            "Password must be at least 6 characters."
        );
        return;
    }

    button.disabled = true;
    button.textContent = "Creating...";

    try {

        const data =
            await apiRequest(
                "/auth/register",
                {
                    method: "POST",
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );

        pendingRegistrationName = name;
        pendingRegistrationEmail = email;
        pendingRegistrationPassword = password;

        showOtpView(email);

        setMessage(
            $("otpMessage"),
            data.message ||
            "OTP sent to your email.",
            true
        );

    } catch (error) {

        console.error(
            "Registration error:",
            error
        );

        setMessage(
            $("registerMessage"),
            error.message ||
            "Registration failed."
        );

    } finally {

        button.disabled = false;
        button.textContent =
            "Create Account";

    }

}
```

);

/* =========================================================
OTP VERIFY
========================================================= */

$("otpForm")?.addEventListener(
"submit",
async (event) => {

```
    event.preventDefault();

    const button =
        $("verifyOtpButton");

    const otp =
        $("otpInput").value.trim();

    if (!/^\d{6}$/.test(otp)) {

        setMessage(
            $("otpMessage"),
            "Enter a valid 6-digit OTP."
        );

        return;
    }

    button.disabled = true;
    button.textContent = "Verifying...";

    try {

        const data =
            await apiRequest(
                "/auth/verify-otp",
                {
                    method: "POST",
                    body: JSON.stringify({
                        email:
                            pendingRegistrationEmail,
                        otp
                    })
                }
            );

        setMessage(
            $("otpMessage"),
            data.message ||
            "Email verified successfully.",
            true
        );

        /*
         * Some backends automatically create/login
         * the user after OTP verification.
         */
        if (data.token) {

            saveSession(
                data.token,
                data.user
            );

            closeAuth();

            return;
        }

        /*
         * If verification only creates the account,
         * automatically login using the credentials.
         */
        if (
            pendingRegistrationEmail &&
            pendingRegistrationPassword
        ) {

            try {

                const loginData =
                    await apiRequest(
                        "/auth/login",
                        {
                            method: "POST",
                            body: JSON.stringify({
                                email:
                                    pendingRegistrationEmail,
                                password:
                                    pendingRegistrationPassword
                            })
                        }
                    );

                if (loginData.token) {

                    saveSession(
                        loginData.token,
                        loginData.user
                    );

                    closeAuth();

                    return;
                }

            } catch (loginError) {

                console.warn(
                    "Automatic login failed:",
                    loginError
                );

            }
        }

        setTimeout(() => {

            showLoginView();

            setMessage(
                $("loginMessage"),
                "Email verified. Please login.",
                true
            );

        }, 700);

    } catch (error) {

        console.error(
            "OTP verification error:",
            error
        );

        setMessage(
            $("otpMessage"),
            error.message ||
            "OTP verification failed."
        );

    } finally {

        button.disabled = false;
        button.textContent =
            "Verify Email";

    }

}
```

);

/* =========================================================
RESEND OTP
========================================================= */

$("resendOtpButton")?.addEventListener(
"click",
async () => {

```
    if (!pendingRegistrationEmail) {
        setMessage(
            $("otpMessage"),
            "Registration email not found."
        );
        return;
    }

    const button =
        $("resendOtpButton");

    button.disabled = true;
    button.textContent = "Sending...";

    try {

        const data =
            await apiRequest(
                "/auth/resend-otp",
                {
                    method: "POST",
                    body: JSON.stringify({
                        email:
                            pendingRegistrationEmail
                    })
                }
            );

        setMessage(
            $("otpMessage"),
            data.message ||
            "OTP sent again.",
            true
        );

    } catch (error) {

        setMessage(
            $("otpMessage"),
            error.message ||
            "Could not resend OTP."
        );

    } finally {

        button.disabled = false;
        button.textContent =
            "Resend OTP";

    }

}
```

);

/* =========================================================
LOGIN
========================================================= */

$("loginForm")?.addEventListener(
"submit",
async (event) => {

```
    event.preventDefault();

    const button =
        $("loginSubmit");

    const email =
        $("loginEmail").value.trim();

    const password =
        $("loginPassword").value;

    setMessage(
        $("loginMessage"),
        ""
    );

    button.disabled = true;
    button.textContent = "Logging in...";

    try {

        const data =
            await apiRequest(
                "/auth/login",
                {
                    method: "POST",
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

        if (!data.token) {
            throw new Error(
                "Login succeeded but no authentication token was returned."
            );
        }

        saveSession(
            data.token,
            data.user
        );

        closeAuth();

    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        setMessage(
            $("loginMessage"),
            error.message ||
            "Login failed."
        );

    } finally {

        button.disabled = false;
        button.textContent =
            "Login";

    }

}
```

);

/* =========================================================
SESSION
========================================================= */

function saveSession(token, user = null) {

```
localStorage.setItem(
    "risx_token",
    token
);

if (user) {

    localStorage.setItem(
        "risx_user",
        JSON.stringify(user)
    );

    currentUser = user;

}

updateAuthUI();

loadCurrentUser();
```

}

function logout() {

```
localStorage.removeItem(
    "risx_token"
);

localStorage.removeItem(
    "risx_user"
);

currentUser = null;

updateAuthUI();

hide($("dashboard"));
hide($("orders"));

window.location.hash = "#home";
```

}

$("logoutButton")?.addEventListener(
"click",
logout
);

function updateAuthUI() {

```
const token =
    localStorage.getItem("risx_token");

if (!token) {

    show($("loginButton"));
    hide($("userArea"));
    hide($("ordersNav"));
    hide($("dashboard"));
    hide($("orders"));

    return;
}

hide($("loginButton"));
show($("userArea"));
show($("ordersNav"));
show($("dashboard"));

if (currentUser) {

    const name =
        currentUser.name ||
        currentUser.email ||
        "User";

    $("navUserName").textContent =
        name;

    $("profileName").textContent =
        currentUser.name ||
        "User";

    $("profileEmail").textContent =
        currentUser.email ||
        "";

    $("profileRole").textContent =
        currentUser.role ||
        "CUSTOMER";
}
```

}

/* =========================================================
LOAD CURRENT USER
========================================================= */

async function loadCurrentUser() {

```
const token =
    localStorage.getItem("risx_token");

if (!token) return;

try {

    const data =
        await apiRequest(
            "/auth/me"
        );

    const user =
        data.user ||
        data;

    if (user) {

        currentUser = user;

        localStorage.setItem(
            "risx_user",
            JSON.stringify(user)
        );

    }

    updateAuthUI();

} catch (error) {

    console.warn(
        "Could not load current user:",
        error
    );

    /*
     * A 401/403 means the token is no longer valid.
     */
    if (
        error.status === 401 ||
        error.status === 403
    ) {

        logout();

    }

}
```

}

/* =========================================================
LOAD SERVICES
========================================================= */

async function loadServices() {

```
const grid =
    $("servicesGrid");

if (!grid) return;

grid.innerHTML = `
    <div class="glass loading-services">
        <div class="loader-circle"></div>
        <p>Loading services...</p>
    </div>
`;

try {

    const data =
        await apiRequest(
            "/services"
        );

    const services =
        Array.isArray(data)
            ? data
            : data.services || [];

    if (!services.length) {

        grid.innerHTML = `
            <div class="glass loading-services">
                <p>No services are currently available.</p>
            </div>
        `;

        return;
    }

    grid.innerHTML =
        services.map(
            createServiceCard
        ).join("");

    document
        .querySelectorAll(
            ".service-order-btn"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        Number(
                            button.dataset.serviceId
                        );

                    const service =
                        services.find(
                            item =>
                                Number(item.id) === id
                        );

                    if (service) {
                        startServiceOrder(
                            service
                        );
                    }

                }
            );

        });

} catch (error) {

    console.error(
        "Services error:",
        error
    );

    grid.innerHTML = `
        <div class="glass loading-services">
            <p>Unable to load services.</p>
            <button
                class="service-order-btn"
                onclick="loadServices()">
                Try Again
            </button>
        </div>
    `;

}
```

}

function createServiceCard(service) {

```
const id =
    Number(service.id);

const name =
    escapeHTML(
        service.name ||
        "Service"
    );

const description =
    escapeHTML(
        service.description ||
        "Professional digital service."
    );

const price =
    formatPrice(
        service.price
    );

return `
    <article class="glass service-card">

        <div class="service-icon">
            <i class="fas fa-layer-group"></i>
        </div>

        <h3>${name}</h3>

        <p>${description}</p>

        <div class="service-price">
            ${price}
            <small> / unit</small>
        </div>

        <button
            class="service-order-btn"
            data-service-id="${id}"
            type="button">

            Order Now

        </button>

    </article>
`;
```

}

/* =========================================================
SERVICE ORDER START
========================================================= */

function startServiceOrder(service) {

```
const token =
    localStorage.getItem("risx_token");

if (!token) {

    selectedService = service;

    openAuth();

    setMessage(
        $("loginMessage"),
        "Please login to place an order."
    );

    return;
}

selectedService = service;

/*
 * If service has formSchema, build the form.
 * Otherwise still show a basic quantity/order form.
 */
openCustomerForm(service);
```

}

/* =========================================================
CUSTOMER FORM
========================================================= */

function openCustomerForm(service) {

```
if (!service) return;

selectedService = service;

$("dynamicServiceName").textContent =
    service.name || "Service";

$("dynamicServicePrice").textContent =
    formatPrice(service.price);

$("dynamicQuantity").value = 1;

setMessage(
    $("customerFormMessage"),
    ""
);

buildDynamicCustomerFields(
    service.formSchema
);

updateDynamicTotal();

showModal(
    $("customerFormModal")
);
```

}

$("closeCustomerForm")?.addEventListener(
"click",
() => {

```
    hideModal(
        $("customerFormModal")
    );

}
```

);

$("dynamicQuantity")?.addEventListener(
"input",
updateDynamicTotal
);

function updateDynamicTotal() {

```
if (!selectedService) return;

let quantity =
    Number(
        $("dynamicQuantity")?.value
    );

if (
    !Number.isFinite(quantity) ||
    quantity < 1
) {
    quantity = 1;
}

const price =
    Number(selectedService.price) || 0;

const total =
    price * quantity;

if ($("dynamicOrderTotal")) {

    $("dynamicOrderTotal").textContent =
        formatPrice(total);

}
```

}

/* =========================================================
DYNAMIC FORM SCHEMA
========================================================= */

function buildDynamicCustomerFields(formSchema) {

```
const container =
    $("dynamicCustomerFields");

if (!container) return;

container.innerHTML = "";

const fields =
    normalizeFormSchema(
        formSchema
    );

if (!fields.length) {

    container.innerHTML = `
        <div class="empty-state">
            No additional information is required.
        </div>
    `;

    return;
}

fields.forEach(
    (field, index) => {

        const wrapper =
            document.createElement(
                "div"
            );

        wrapper.className =
            "dynamic-field";

        const id =
            `customerField_${index}`;

        const label =
            document.createElement(
                "label"
            );

        label.htmlFor = id;

        label.textContent =
            field.label ||
            field.name ||
            `Information ${index + 1}`;

        wrapper.appendChild(label);

        let input;

        const type =
            String(
                field.type ||
                "text"
            ).toLowerCase();

        if (type === "textarea") {

            input =
                document.createElement(
                    "textarea"
                );

            input.rows = 4;

        } else if (
            type === "select" &&
            Array.isArray(field.options)
        ) {

            input =
                document.createElement(
                    "select"
                );

            input.innerHTML = `
                <option value="">
                    Select an option
                </option>
            `;

            field.options.forEach(
                option => {

                    const optionElement =
                        document.createElement(
                            "option"
                        );

                    if (
                        typeof option === "object"
                    ) {

                        optionElement.value =
                            option.value ??
                            option.label ??
                            "";

                        optionElement.textContent =
                            option.label ??
                            option.value ??
                            "";

                    } else {

                        optionElement.value =
                            option;

                        optionElement.textContent =
                            option;

                    }

                    input.appendChild(
                        optionElement
                    );

                }
            );

        } else {

            input =
                document.createElement(
                    "input"
                );

            const safeTypes = [
                "text",
                "email",
                "number",
                "tel",
                "url",
                "date"
            ];

            input.type =
                safeTypes.includes(type)
                    ? type
                    : "text";

        }

        input.id = id;

        input.name =
            field.name ||
            `field_${index + 1}`;

        input.placeholder =
            field.placeholder ||
            "";

        if (field.required) {
            input.required = true;
        }

        if (field.minLength) {
            input.minLength =
                Number(field.minLength);
        }

        if (field.maxLength) {
            input.maxLength =
                Number(field.maxLength);
        }

        if (field.min !== undefined) {
            input.min =
                Number(field.min);
        }

        if (field.max !== undefined) {
            input.max =
                Number(field.max);
        }

        wrapper.appendChild(input);

        container.appendChild(wrapper);

    }
);
```

}

/*

* Supports several common schema formats:
*
* [
* {
* ```
   name: "username",
  ```
* ```
   label: "Username",
  ```
* ```
   type: "text",
  ```
* ```
   required: true
  ```
* }
* ]
*
* OR:
*
* {
* fields: [...]
* }
*
* OR:
*
* {
* username: {
* ```
   type: "text",
  ```
* ```
   required: true
  ```
* }
* }
  */

function normalizeFormSchema(schema) {

```
if (!schema) {
    return [];
}

if (Array.isArray(schema)) {
    return schema.filter(
        item =>
            item &&
            typeof item === "object"
    );
}

if (
    typeof schema === "object" &&
    Array.isArray(schema.fields)
) {

    return schema.fields.filter(
        item =>
            item &&
            typeof item === "object"
    );

}

if (typeof schema === "object") {

    return Object.entries(
        schema
    ).map(
        ([name, config]) => {

            if (
                typeof config === "string"
            ) {

                return {
                    name,
                    label: config,
                    type: "text"
                };

            }

            if (
                typeof config === "object" &&
                config !== null
            ) {

                return {
                    name,
                    ...config
                };

            }

            return {
                name,
                label: name,
                type: "text"
            };

        }
    );

}

return [];
```

}

/* =========================================================
CUSTOMER FORM SUBMIT
========================================================= */

$("customerForm")?.addEventListener(
"submit",
async (event) => {

```
    event.preventDefault();

    if (!selectedService) {

        setMessage(
            $("customerFormMessage"),
            "Please select a service."
        );

        return;
    }

    const button =
        $("customerFormSubmit");

    const quantity =
        Number(
            $("dynamicQuantity").value
        );

    if (
        !Number.isInteger(quantity) ||
        quantity < 1
    ) {

        setMessage(
            $("customerFormMessage"),
            "Quantity must be at least 1."
        );

        return;
    }

    const customerDetails =
        collectCustomerDetails();

    if (!customerDetails) {
        return;
    }

    button.disabled = true;
    button.textContent =
        "Creating Order...";

    setMessage(
        $("customerFormMessage"),
        ""
    );

    try {

        /*
         * Create the order.
         */
        const orderData =
            await apiRequest(
                "/orders",
                {
                    method: "POST",
                    body: JSON.stringify({
                        serviceId:
                            Number(
                                selectedService.id
                            ),
                        quantity,
                        customerDetails
                    })
                }
            );

        const order =
            orderData.order ||
            orderData;

        /*
         * If backend directly returns a payment/order
         * object, use it. Otherwise create Razorpay order.
         */
        let razorpayOrder =
            orderData.razorpayOrder ||
            orderData.paymentOrder ||
            orderData.razorpay ||
            null;

        if (!razorpayOrder) {

            const paymentResponse =
                await apiRequest(
                    "/payment/create-order",
                    {
                        method: "POST",
                        body: JSON.stringify({
                            orderId:
                                order?.id ||
                                orderData.orderId
                        })
                    }
                );

            razorpayOrder =
                paymentResponse.order ||
                paymentResponse.razorpayOrder ||
                paymentResponse;

        }

        if (
            !razorpayOrder ||
            !razorpayOrder.id
        ) {

            throw new Error(
                "Payment order was not created."
            );

        }

        hideModal(
            $("customerFormModal")
        );

        openRazorpayCheckout(
            razorpayOrder,
            order
        );

    } catch (error) {

        console.error(
            "Order creation error:",
            error
        );

        setMessage(
            $("customerFormMessage"),
            error.message ||
            "Unable to create order."
        );

    } finally {

        button.disabled = false;
        button.textContent =
            "Continue to Payment";

    }

}
```

);

/* =========================================================
COLLECT CUSTOMER DETAILS
========================================================= */

function collectCustomerDetails() {

```
const details = {};

const fields =
    document.querySelectorAll(
        "#dynamicCustomerFields input, " +
        "#dynamicCustomerFields textarea, " +
        "#dynamicCustomerFields select"
    );

for (const field of fields) {

    const value =
        field.value.trim();

    if (
        field.required &&
        !value
    ) {

        setMessage(
            $("customerFormMessage"),
            `${getFieldLabel(field)} is required.`
        );

        field.focus();

        return null;
    }

    details[field.name] =
        value;

}

return details;
```

}

function getFieldLabel(field) {

```
const label =
    document.querySelector(
        `label[for="${CSS.escape(field.id)}"]`
    );

return label?.textContent ||
    field.name ||
    "This field";
```

}

/* =========================================================
RAZORPAY
========================================================= */

async function openRazorpayCheckout(
razorpayOrder,
order
) {

```
if (
    typeof Razorpay ===
    "undefined"
) {

    alert(
        "Razorpay Checkout could not be loaded. Please disable ad/script blocking and try again."
    );

    return;
}

const token =
    localStorage.getItem(
        "risx_token"
    );

if (!token) {

    alert(
        "Your login session has expired. Please login again."
    );

    openAuth();

    return;
}

/*
 * IMPORTANT:
 *
 * Razorpay key_id should normally be returned
 * by your backend or made available safely as
 * a public key.
 *
 * The secret key must NEVER be placed here.
 */
const keyId =
    razorpayOrder.key_id ||
    razorpayOrder.key ||
    razorpayOrder.keyId;

if (!keyId) {

    alert(
        "Razorpay key ID was not returned by the server."
    );

    console.error(
        "Missing Razorpay key ID:",
        razorpayOrder
    );

    return;
}

const options = {

    key: keyId,

    amount:
        razorpayOrder.amount,

    currency:
        razorpayOrder.currency ||
        "INR",

    name:
        "RISX GTI",

    description:
        selectedService?.name ||
        "RISX GTI Service",

    order_id:
        razorpayOrder.id,

    prefill: {

        name:
            currentUser?.name ||
            "",

        email:
            currentUser?.email ||
            ""

    },

    theme: {
        color: "#7c4dff"
    },

    handler:
        async function(response) {

            try {

                await verifyPayment(
                    response,
                    order
                );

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

        },

    modal: {

        ondismiss: function() {

            console.log(
                "Razorpay checkout closed."
            );

        }

    }

};

const checkout =
    new Razorpay(options);

checkout.on(
    "payment.failed",
    function(response) {

        console.error(
            "Razorpay payment failed:",
            response
        );

        alert(
            "Payment failed. Please try again."
        );

    }
);

checkout.open();
```

}

/* =========================================================
PAYMENT VERIFY
========================================================= */

async function verifyPayment(
razorpayResponse,
order
) {

```
const data =
    await apiRequest(
        "/payment/verify",
        {
            method: "POST",
            body: JSON.stringify({

                razorpay_order_id:
                    razorpayResponse
                        .razorpay_order_id,

                razorpay_payment_id:
                    razorpayResponse
                        .razorpay_payment_id,

                razorpay_signature:
                    razorpayResponse
                        .razorpay_signature,

                orderId:
                    order?.id ||
                    null

            })
        }
    );

alert(
    data.message ||
    "Payment successful! Your order has been placed."
);

await loadOrders();

document
    .getElementById("orders")
    ?.scrollIntoView({
        behavior: "smooth"
    });
```

}

/* =========================================================
ORDERS
========================================================= */

$("dashboardOrdersButton")?.addEventListener(
"click",
async () => {

```
    show($("orders"));

    $("orders")
        ?.scrollIntoView({
            behavior: "smooth"
        });

    await loadOrders();

}
```

);

$("refreshOrders")?.addEventListener(
"click",
loadOrders
);

async function loadOrders() {

```
const token =
    localStorage.getItem(
        "risx_token"
    );

if (!token) return;

const container =
    $("ordersContainer");

if (!container) return;

container.innerHTML = `
    <div class="glass empty-state">
        Loading your orders...
    </div>
`;

try {

    const data =
        await apiRequest(
            "/orders/my"
        );

    const orders =
        Array.isArray(data)
            ? data
            : data.orders || [];

    if (!orders.length) {

        container.innerHTML = `
            <div class="glass empty-state">
                <i class="fas fa-box-open"></i>
                <p>No orders yet.</p>
            </div>
        `;

        return;
    }

    container.innerHTML =
        orders.map(
            createOrderCard
        ).join("");

} catch (error) {

    console.error(
        "Orders error:",
        error
    );

    container.innerHTML = `
        <div class="glass empty-state">
            <p>
                Unable to load your orders.
            </p>
            <button
                class="refresh-btn"
                onclick="loadOrders()">
                Try Again
            </button>
        </div>
    `;

}
```

}

function createOrderCard(order) {

```
const orderNumber =
    escapeHTML(
        order.orderNumber ||
        `#${order.id || ""}`
    );

const serviceName =
    escapeHTML(
        order.service?.name ||
        "Service"
    );

const status =
    escapeHTML(
        order.status ||
        "PENDING"
    );

const paymentStatus =
    escapeHTML(
        order.payment?.status ||
        "PENDING"
    );

const quantity =
    Number(order.quantity) || 1;

const total =
    formatPrice(
        order.totalAmount
    );

const date =
    order.createdAt
        ? new Date(
            order.createdAt
          ).toLocaleString("en-IN")
        : "Unknown";

return `
    <article class="glass order-card">

        <div class="order-card-top">

            <div>
                <div class="order-number">
                    ${orderNumber}
                </div>

                <small>
                    ${serviceName}
                </small>
            </div>

            <span class="status-badge">
                ${status}
            </span>

        </div>

        <div class="order-card-details">

            <div>
                <small>Quantity</small>
                <strong>${quantity}</strong>
            </div>

            <div>
                <small>Total</small>
                <strong>${total}</strong>
            </div>

            <div>
                <small>Payment</small>
                <strong>${paymentStatus}</strong>
            </div>

            <div>
                <small>Date</small>
                <strong>${escapeHTML(date)}</strong>
            </div>

        </div>

    </article>
`;
```

}

/* =========================================================
ESCAPE HTML
========================================================= */

function escapeHTML(value) {

```
return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
```

}

/* =========================================================
MODAL BACKDROP CLOSE
========================================================= */

document
.querySelectorAll(".modal-overlay")
.forEach(modal => {

```
    modal.addEventListener(
        "click",
        event => {

            if (
                event.target === modal
            ) {

                hideModal(modal);

            }

        }
    );

});
```

/* =========================================================
ESC KEY
========================================================= */

document.addEventListener(
"keydown",
event => {

```
    if (
        event.key !== "Escape"
    ) {
        return;
    }

    document
        .querySelectorAll(
            ".modal-overlay.show"
        )
        .forEach(
            modal =>
                hideModal(modal)
        );

}
```

);

/* =========================================================
INITIALIZATION
========================================================= */

async function initializeApp() {

```
/*
 * Restore cached user first.
 */
const savedUser =
    localStorage.getItem(
        "risx_user"
    );

if (savedUser) {

    try {

        currentUser =
            JSON.parse(
                savedUser
            );

    } catch {

        currentUser = null;

    }

}

updateAuthUI();

await loadServices();

if (
    localStorage.getItem(
        "risx_token"
    )
) {

    await loadCurrentUser();

}


}

initializeApp();

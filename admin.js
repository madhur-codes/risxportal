/* ==========================================================
   RISXPORTAL ADMIN PANEL
   Dynamic Service Form System
========================================================== */

const API_BASE = "https://risxportal-backend.onrender.com/api";


// ==========================================================
// AUTH
// ==========================================================

function getToken() {
    return localStorage.getItem("risx_token");
}

function getUser() {
    const storedUser = localStorage.getItem("risx_user");

    if (!storedUser) {
        return null;
    }

    try {
        return JSON.parse(storedUser);
    } catch (error) {
        console.error("Invalid stored user:", error);
        return null;
    }
}


// ==========================================================
// AUTH CHECK
// ==========================================================

const token = getToken();
const user = getUser();

if (!token || !user) {
    alert("Please login first.");
    window.location.href = "index.html";
}

if (user && String(user.role || "").toUpperCase() !== "ADMIN") {
    alert(
        `Admin access required.\nCurrent role: ${user.role || "UNKNOWN"}`
    );

    window.location.href = "index.html";
}


// ==========================================================
// DOM
// ==========================================================

const sidebar =
    document.getElementById("sidebar");

const menuButton =
    document.getElementById("menuButton");

const pageTitle =
    document.getElementById("pageTitle");

const pageSubtitle =
    document.getElementById("pageSubtitle");

const adminName =
    document.getElementById("adminName");

const logoutButton =
    document.getElementById("logoutButton");

const navItems =
    document.querySelectorAll(".nav-item");

const sections =
    document.querySelectorAll(".admin-section");


// ==========================================================
// DASHBOARD DOM
// ==========================================================

const totalUsers =
    document.getElementById("totalUsers");

const totalOrders =
    document.getElementById("totalOrders");

const pendingOrders =
    document.getElementById("pendingOrders");

const processingOrders =
    document.getElementById("processingOrders");

const completedOrders =
    document.getElementById("completedOrders");

const totalRevenue =
    document.getElementById("totalRevenue");

const refreshDashboard =
    document.getElementById("refreshDashboard");


// ==========================================================
// ORDERS DOM
// ==========================================================

const ordersTableBody =
    document.getElementById("ordersTableBody");

const refreshOrders =
    document.getElementById("refreshOrders");


// ==========================================================
// USERS DOM
// ==========================================================

const usersTableBody =
    document.getElementById("usersTableBody");

const refreshUsers =
    document.getElementById("refreshUsers");


// ==========================================================
// SERVICES DOM
// ==========================================================

const servicesAdminGrid =
    document.getElementById("servicesAdminGrid");

const refreshServices =
    document.getElementById("refreshServices");

const addServiceButton =
    document.getElementById("addServiceButton");


// ==========================================================
// PAYMENTS DOM
// ==========================================================

const paymentsTableBody =
    document.getElementById("paymentsTableBody");

const refreshPayments =
    document.getElementById("refreshPayments");


// ==========================================================
// SERVICE MODAL DOM
// ==========================================================

const serviceModal =
    document.getElementById("serviceModal");

const closeServiceModal =
    document.getElementById("closeServiceModal");

const serviceModalTitle =
    document.getElementById("serviceModalTitle");

const serviceForm =
    document.getElementById("serviceForm");

const serviceId =
    document.getElementById("serviceId");

const serviceName =
    document.getElementById("serviceName");

const serviceDescription =
    document.getElementById("serviceDescription");

const servicePrice =
    document.getElementById("servicePrice");

const serviceActive =
    document.getElementById("serviceActive");

const serviceMessage =
    document.getElementById("serviceMessage");

const saveServiceButton =
    document.getElementById("saveServiceButton");

    const addFormFieldButton =
    document.getElementById("addFormFieldButton");

const addFirstFormFieldButton =
    document.getElementById("addFirstFormFieldButton");

const formBuilder =
    document.getElementById("formBuilder");

const formBuilderEmpty =
    document.getElementById("formBuilderEmpty");

const formPreviewWrapper =
    document.getElementById("formPreviewWrapper");

const formPreview =
    document.getElementById("formPreview");

let serviceFormFields = [];


// ==========================================================
// ORDER STATUS MODAL
// ==========================================================

const statusModal =
    document.getElementById("statusModal");

const closeStatusModal =
    document.getElementById("closeStatusModal");

const statusOrderNumber =
    document.getElementById("statusOrderNumber");

const orderStatus =
    document.getElementById("orderStatus");

const statusMessage =
    document.getElementById("statusMessage");

const saveStatusButton =
    document.getElementById("saveStatusButton");

let selectedOrderId = null;


// ==========================================================
// TOAST
// ==========================================================

const toast =
    document.getElementById("toast");


// ==========================================================
// ADMIN NAME
// ==========================================================

if (adminName && user) {
    adminName.textContent =
        user.name || "Admin";
}


// ==========================================================
// API HELPER
// ==========================================================

async function apiRequest(
    endpoint,
    options = {}
) {

    const currentToken =
        localStorage.getItem("risx_token");

    if (!currentToken) {

        handleLogout(
            "Your login session has expired."
        );

        throw new Error(
            "Authentication required."
        );
    }


    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {}),
        "Authorization": `Bearer ${currentToken}`
    };


    let response;

    try {

        response = await fetch(
            `${API_BASE}${endpoint}`,
            {
                ...options,
                headers
            }
        );

    } catch (error) {

        throw new Error(
            "Unable to connect to the RISXPortal server."
        );

    }


    let data = {};

    try {

        data = await response.json();

    } catch {

        data = {};

    }


    if (response.status === 401) {

        handleLogout(
            "Your login session has expired. Please login again."
        );

        throw new Error(
            "Authentication expired."
        );
    }


    if (response.status === 403) {

        throw new Error(
            data.message ||
            "You do not have administrator permission."
        );

    }


    if (!response.ok) {

        throw new Error(
            data.message ||
            "Request failed."
        );

    }


    return data;
}


// ==========================================================
// LOGOUT
// ==========================================================

function handleLogout(message = null) {

    localStorage.removeItem("risx_token");
    localStorage.removeItem("risx_user");

    if (message) {
        alert(message);
    }

    window.location.href =
        "index.html";
}


if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        () => {
            handleLogout();
        }
    );

}


// ==========================================================
// SECTION INFORMATION
// ==========================================================

const sectionInfo = {

    dashboard: {
        title: "Dashboard",
        subtitle: "RISXPortal administration"
    },

    orders: {
        title: "Orders",
        subtitle: "Manage customer orders"
    },

    users: {
        title: "Users",
        subtitle: "Manage registered users"
    },

    services: {
        title: "Services",
        subtitle: "Manage RISXPortal services"
    },

    payments: {
        title: "Payments",
        subtitle: "Monitor payment transactions"
    }

};


// ==========================================================
// SHOW SECTION
// ==========================================================

function showSection(sectionName) {

    navItems.forEach(item => {

        item.classList.toggle(
            "active",
            item.dataset.section === sectionName
        );

    });


    sections.forEach(section => {

        section.classList.toggle(
            "active",
            section.id === `${sectionName}Section`
        );

    });


    const info =
        sectionInfo[sectionName];


    if (info) {

        if (pageTitle) {
            pageTitle.textContent =
                info.title;
        }

        if (pageSubtitle) {
            pageSubtitle.textContent =
                info.subtitle;
        }

    }


    if (
        window.innerWidth <= 900 &&
        sidebar
    ) {

        sidebar.classList.remove(
            "open"
        );

    }


    switch (sectionName) {

        case "dashboard":
            loadDashboard();
            break;

        case "orders":
            loadOrders();
            break;

        case "users":
            loadUsers();
            break;

        case "services":
            loadServices();
            break;

        case "payments":
            loadPayments();
            break;

    }

}


// ==========================================================
// NAVIGATION EVENTS
// ==========================================================

navItems.forEach(item => {

    item.addEventListener(
        "click",
        () => {

            const section =
                item.dataset.section;

            if (section) {
                showSection(section);
            }

        }
    );

});


// ==========================================================
// MOBILE MENU
// ==========================================================

if (menuButton && sidebar) {

    menuButton.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "open"
            );

        }
    );

}


// ==========================================================
// QUICK ACTIONS
// ==========================================================

document
    .querySelectorAll(".quick-action")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const section =
                    button.dataset.go;

                if (section) {
                    showSection(section);
                }

            }
        );

    });


// ==========================================================
// DASHBOARD
// ==========================================================

async function loadDashboard() {

    try {

        const [
            usersData,
            ordersData
        ] = await Promise.all([

            apiRequest(
                "/admin/users"
            ),

            apiRequest(
                "/admin/orders"
            )

        ]);


        const users =
            extractArray(
                usersData,
                [
                    "users",
                    "data"
                ]
            );


        const orders =
            extractArray(
                ordersData,
                [
                    "orders",
                    "data"
                ]
            );


        updateDashboardStats(
            users,
            orders
        );


    } catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

        showToast(
            error.message ||
            "Failed to load dashboard."
        );

    }

}


// ==========================================================
// DASHBOARD STATS
// ==========================================================

function updateDashboardStats(
    users,
    orders
) {

    if (totalUsers) {

        totalUsers.textContent =
            users.length;

    }


    if (totalOrders) {

        totalOrders.textContent =
            orders.length;

    }


    const pending =
        orders.filter(
            order =>
                String(
                    order.status || ""
                ).toUpperCase() ===
                "PENDING"
        ).length;


    const processing =
        orders.filter(
            order =>
                String(
                    order.status || ""
                ).toUpperCase() ===
                "PROCESSING"
        ).length;


    const completed =
        orders.filter(
            order =>
                String(
                    order.status || ""
                ).toUpperCase() ===
                "COMPLETED"
        ).length;


    if (pendingOrders) {

        pendingOrders.textContent =
            pending;

    }


    if (processingOrders) {

        processingOrders.textContent =
            processing;

    }


    if (completedOrders) {

        completedOrders.textContent =
            completed;

    }


    const revenue =
        orders.reduce(
            (sum, order) => {

                const status =
                    String(
                        order.status || ""
                    ).toUpperCase();


                if (
                    status === "COMPLETED" ||
                    status === "PROCESSING" ||
                    status === "PENDING"
                ) {

                    return sum +
                        Number(
                            order.totalAmount ||
                            order.total ||
                            0
                        );

                }


                return sum;

            },
            0
        );


    if (totalRevenue) {

        totalRevenue.textContent =
            formatCurrency(revenue);

    }

}


// ==========================================================
// ORDERS
// ==========================================================

async function loadOrders() {

    if (!ordersTableBody) {
        return;
    }


    ordersTableBody.innerHTML = `
        <tr>
            <td colspan="8" class="loading-cell">
                Loading orders...
            </td>
        </tr>
    `;


    try {

        const data =
            await apiRequest(
                "/admin/orders"
            );


        const orders =
            extractArray(
                data,
                [
                    "orders",
                    "data"
                ]
            );


        renderOrdersTable(
            orders
        );


        updateOrderStats(
            orders
        );


    } catch (error) {

        console.error(
            "Orders error:",
            error
        );


        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="loading-cell">
                    ${escapeHTML(
                        error.message ||
                        "Failed to load orders."
                    )}
                </td>
            </tr>
        `;

    }

}


// ==========================================================
// RENDER ORDERS
// ==========================================================

function renderOrdersTable(
    orders
) {

    if (!ordersTableBody) {
        return;
    }


    if (!orders.length) {

        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="loading-cell">
                    No orders found.
                </td>
            </tr>
        `;

        return;
    }


    ordersTableBody.innerHTML =
        orders.map(order => {

            const id =
                order.id ?? "-";


            const orderNumber =
                order.orderNumber ||
                `#${id}`;


            const customer =
                order.user?.name ||
                order.customer?.name ||
                "Unknown";


            const service =
                order.service?.name ||
                "Unknown";


            const quantity =
                order.quantity ?? 1;


            const total =
                Number(
                    order.totalAmount ||
                    order.total ||
                    0
                );


            const paymentStatus =
                order.payment?.status ||
                order.paymentStatus ||
                "PENDING";


            const status =
                String(
                    order.status ||
                    "PENDING"
                ).toUpperCase();


            return `
                <tr>

                    <td>
                        <strong>
                            ${escapeHTML(
                                orderNumber
                            )}
                        </strong>
                    </td>

                    <td>
                        ${escapeHTML(
                            customer
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            service
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            String(quantity)
                        )}
                    </td>

                    <td>
                        ${formatCurrency(
                            total
                        )}
                    </td>

                    <td>
                        <span class="status-badge">
                            ${escapeHTML(
                                String(
                                    paymentStatus
                                ).toUpperCase()
                            )}
                        </span>
                    </td>

                    <td>
                        <span
                            class="status-badge status-${escapeHTML(
                                status
                            )}"
                        >
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>

                        <button
                            class="secondary-button order-status-button"
                            type="button"
                            data-id="${escapeHTML(
                                String(id)
                            )}"
                            data-order="${escapeHTML(
                                String(orderNumber)
                            )}"
                            data-status="${escapeHTML(
                                status
                            )}"
                        >
                            Update
                        </button>

                    </td>

                </tr>
            `;

        }).join("");


    document
        .querySelectorAll(
            ".order-status-button"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    openStatusModal(
                        button.dataset.id,
                        button.dataset.order,
                        button.dataset.status
                    );

                }
            );

        });

}


// ==========================================================
// ORDER STATS
// ==========================================================

function updateOrderStats(
    orders
) {

    if (totalOrders) {

        totalOrders.textContent =
            orders.length;

    }


    if (pendingOrders) {

        pendingOrders.textContent =
            orders.filter(
                order =>
                    String(
                        order.status || ""
                    ).toUpperCase() ===
                    "PENDING"
            ).length;

    }


    if (processingOrders) {

        processingOrders.textContent =
            orders.filter(
                order =>
                    String(
                        order.status || ""
                    ).toUpperCase() ===
                    "PROCESSING"
            ).length;

    }


    if (completedOrders) {

        completedOrders.textContent =
            orders.filter(
                order =>
                    String(
                        order.status || ""
                    ).toUpperCase() ===
                    "COMPLETED"
            ).length;

    }

}


// ==========================================================
// ORDER STATUS MODAL
// ==========================================================

function openStatusModal(
    id,
    orderNumber,
    currentStatus
) {

    selectedOrderId =
        id;


    if (statusOrderNumber) {

        statusOrderNumber.textContent =
            `Order ${orderNumber}`;

    }


    if (orderStatus) {

        orderStatus.value =
            currentStatus ||
            "PENDING";

    }


    if (statusMessage) {

        statusMessage.textContent =
            "";

        statusMessage.className =
            "form-message";

    }


    if (statusModal) {

        statusModal.classList.add(
            "active"
        );

        statusModal.style.display =
            "flex";

    }

}


function closeStatusModalWindow() {

    selectedOrderId =
        null;


    if (statusModal) {

        statusModal.classList.remove(
            "active"
        );

        statusModal.style.display =
            "none";

    }

}


if (closeStatusModal) {

    closeStatusModal.addEventListener(
        "click",
        closeStatusModalWindow
    );

}


if (statusModal) {

    statusModal.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                statusModal
            ) {

                closeStatusModalWindow();

            }

        }
    );

}


// ==========================================================
// SAVE ORDER STATUS
// ==========================================================

if (saveStatusButton) {

    saveStatusButton.addEventListener(
        "click",
        async () => {

            if (!selectedOrderId) {
                return;
            }


            const status =
                orderStatus?.value;


            if (!status) {
                return;
            }


            saveStatusButton.disabled =
                true;

            saveStatusButton.textContent =
                "Updating...";


            try {

                await apiRequest(
                    `/admin/orders/${selectedOrderId}/status`,
                    {
                        method: "PATCH",

                        body:
                            JSON.stringify({
                                status
                            })
                    }
                );


                showToast(
                    "Order status updated successfully."
                );


                closeStatusModalWindow();

                await loadOrders();


            } catch (error) {

                console.error(
                    "Status update error:",
                    error
                );


                if (statusMessage) {

                    statusMessage.textContent =
                        error.message ||
                        "Failed to update order.";

                    statusMessage.className =
                        "form-message error";

                }

            } finally {

                saveStatusButton.disabled =
                    false;

                saveStatusButton.textContent =
                    "Update Status";

            }

        }
    );

}


// ==========================================================
// USERS
// ==========================================================

async function loadUsers() {

    if (!usersTableBody) {
        return;
    }


    usersTableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading-cell">
                Loading users...
            </td>
        </tr>
    `;


    try {

        const data =
            await apiRequest(
                "/admin/users"
            );


        const users =
            extractArray(
                data,
                [
                    "users",
                    "data"
                ]
            );


        renderUsers(
            users
        );


        if (totalUsers) {

            totalUsers.textContent =
                users.length;

        }


    } catch (error) {

        console.error(
            "Users error:",
            error
        );


        usersTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-cell">
                    ${escapeHTML(
                        error.message ||
                        "Failed to load users."
                    )}
                </td>
            </tr>
        `;

    }

}


// ==========================================================
// RENDER USERS
// ==========================================================

function renderUsers(
    users
) {

    if (!usersTableBody) {
        return;
    }


    if (!users.length) {

        usersTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-cell">
                    No users found.
                </td>
            </tr>
        `;

        return;
    }


    usersTableBody.innerHTML =
        users.map(item => {

            const joined =
                item.createdAt
                    ? formatDate(
                        item.createdAt
                    )
                    : "-";


            const role =
                String(
                    item.role ||
                    "CUSTOMER"
                ).toUpperCase();


            const emailStatus =
                item.emailVerified ??
                item.isVerified ??
                true;


            return `
                <tr>

                    <td>
                        ${escapeHTML(
                            String(
                                item.id ?? "-"
                            )
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            item.name || "-"
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            item.email || "-"
                        )}
                    </td>

                    <td>
                        <span class="status-badge">
                            ${escapeHTML(role)}
                        </span>
                    </td>

                    <td>

                        <span class="status-badge">

                            ${
                                emailStatus
                                    ? "Verified"
                                    : "Unverified"
                            }

                        </span>

                    </td>

                    <td>
                        ${escapeHTML(joined)}
                    </td>

                </tr>
            `;

        }).join("");

}


// ==========================================================
// SERVICES
// ==========================================================

async function loadServices() {

    if (!servicesAdminGrid) {
        return;
    }


    servicesAdminGrid.innerHTML = `
        <div class="loading-card">
            Loading services...
        </div>
    `;


    try {

        const data =
            await apiRequest(
                "/admin/services"
            );


        const services =
            extractArray(
                data,
                [
                    "services",
                    "data"
                ]
            );


        renderServices(
            services
        );


    } catch (error) {

        console.error(
            "Services error:",
            error
        );


        servicesAdminGrid.innerHTML = `
            <div class="loading-card">
                ${escapeHTML(
                    error.message ||
                    "Failed to load services."
                )}
            </div>
        `;

    }

}


// ==========================================================
// RENDER SERVICES
// ==========================================================

function renderServices(
    services
) {

    if (!servicesAdminGrid) {
        return;
    }


    if (!services.length) {

        servicesAdminGrid.innerHTML = `
            <div class="loading-card">
                No services found.
            </div>
        `;

        return;
    }


    servicesAdminGrid.innerHTML =
        services.map(service => {

            const price =
                Number(
                    service.price || 0
                );


            const active =
                service.active ??
                service.isActive ??
                true;


            const formType =
                service.formType ||
                service.form?.type ||
                "NONE";


            return `
                <div
                    class="service-admin-card"
                    data-service-id="${escapeHTML(
                        String(service.id)
                    )}"
                >

                    <div class="service-card-header">

                        <div>

                            <h3>
                                ${escapeHTML(
                                    service.name ||
                                    "Service"
                                )}
                            </h3>

                            <span>
                                ${
                                    active
                                        ? "Active"
                                        : "Inactive"
                                }
                            </span>

                        </div>

                    </div>


                    <p>
                        ${escapeHTML(
                            service.description ||
                            "No description available."
                        )}
                    </p>


                    <div class="service-card-price">
                        ${formatCurrency(price)}
                    </div>


                    <div
                        class="service-form-type"
                        style="
                            margin-top:8px;
                            font-size:12px;
                            opacity:.7;
                        "
                    >
                        Form:
                        ${escapeHTML(
                            String(formType)
                        )}
                    </div>


                    <div class="service-card-actions">

                        <button
                            type="button"
                            class="secondary-button edit-service-button"
                            data-id="${escapeHTML(
                                String(service.id)
                            )}"
                        >

                            <i class="fas fa-pen"></i>

                            Edit

                        </button>

                    </div>

                </div>
            `;

        }).join("");


    document
        .querySelectorAll(
            ".edit-service-button"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        button.dataset.id;


                    const service =
                        services.find(
                            item =>
                                String(item.id) ===
                                String(id)
                        );


                    if (service) {

                        openEditServiceModal(
                            service
                        );

                    }

                }
            );

        });

}

// ==========================================================
// DYNAMIC SERVICE FORM BUILDER
// ==========================================================

function createDefaultFormField() {
    return {
        id: `field_${Date.now()}_${Math.random()
            .toString(36)
            .substring(2, 8)}`,

        type: "text",

        name: "",

        label: "",

        placeholder: "",

        required: true,

        options: []
    };
}


// ==========================================================
// ADD FIELD
// ==========================================================

function addServiceFormField() {

    const field =
        createDefaultFormField();

    serviceFormFields.push(field);

    renderFormBuilder();

    renderFormPreview();
}


// ==========================================================
// REMOVE FIELD
// ==========================================================

function removeServiceFormField(id) {

    serviceFormFields =
        serviceFormFields.filter(
            field =>
                field.id !== id
        );

    renderFormBuilder();

    renderFormPreview();
}


// ==========================================================
// UPDATE FIELD
// ==========================================================

function updateServiceFormField(
    id,
    property,
    value
) {

    const field =
        serviceFormFields.find(
            item =>
                item.id === id
        );

    if (!field) {
        return;
    }

    field[property] =
        value;

    renderFormPreview();
}


// ==========================================================
// RENDER FORM BUILDER
// ==========================================================

function renderFormBuilder() {

    if (!formBuilder) {
        return;
    }


    if (!serviceFormFields.length) {

        formBuilder.innerHTML = "";

        if (formBuilderEmpty) {
            formBuilderEmpty.style.display =
                "block";
        }

        if (formPreviewWrapper) {
            formPreviewWrapper.style.display =
                "none";
        }

        return;
    }


    if (formBuilderEmpty) {
        formBuilderEmpty.style.display =
            "none";
    }

    if (formPreviewWrapper) {
        formPreviewWrapper.style.display =
            "block";
    }


    formBuilder.innerHTML =
        serviceFormFields.map(
            (field, index) => {

                return `
                    <div
                        class="form-builder-field"
                        data-field-id="${escapeHTML(field.id)}"
                    >

                        <div class="form-builder-field-header">

                            <div>

                                <strong>
                                    Field ${index + 1}
                                </strong>

                                <span>
                                    ${escapeHTML(
                                        field.type
                                    )}
                                </span>

                            </div>


                            <button
                                type="button"
                                class="danger-button remove-form-field"
                                data-id="${escapeHTML(field.id)}"
                            >
                                <i class="fas fa-trash"></i>
                                Remove
                            </button>

                        </div>


                        <div class="form-builder-grid">

                            <div>

                                <label>
                                    Field Type
                                </label>

                                <select
                                    class="form-field-type"
                                    data-id="${escapeHTML(field.id)}"
                                >

                                    <option
                                        value="text"
                                        ${field.type === "text" ? "selected" : ""}
                                    >
                                        Text
                                    </option>

                                    <option
                                        value="email"
                                        ${field.type === "email" ? "selected" : ""}
                                    >
                                        Email
                                    </option>

                                    <option
                                        value="url"
                                        ${field.type === "url" ? "selected" : ""}
                                    >
                                        URL
                                    </option>

                                    <option
                                        value="number"
                                        ${field.type === "number" ? "selected" : ""}
                                    >
                                        Number
                                    </option>

                                    <option
                                        value="textarea"
                                        ${field.type === "textarea" ? "selected" : ""}
                                    >
                                        Long Text
                                    </option>

                                    <option
                                        value="select"
                                        ${field.type === "select" ? "selected" : ""}
                                    >
                                        Dropdown
                                    </option>

                                </select>

                            </div>


                            <div>

                                <label>
                                    Field Name
                                </label>

                                <input
                                    type="text"
                                    class="form-field-name"
                                    data-id="${escapeHTML(field.id)}"
                                    value="${escapeHTML(field.name)}"
                                    placeholder="username"
                                >

                            </div>


                            <div>

                                <label>
                                    Label
                                </label>

                                <input
                                    type="text"
                                    class="form-field-label"
                                    data-id="${escapeHTML(field.id)}"
                                    value="${escapeHTML(field.label)}"
                                    placeholder="Instagram Username"
                                >

                            </div>


                            <div>

                                <label>
                                    Placeholder
                                </label>

                                <input
                                    type="text"
                                    class="form-field-placeholder"
                                    data-id="${escapeHTML(field.id)}"
                                    value="${escapeHTML(field.placeholder)}"
                                    placeholder="Enter username"
                                >

                            </div>

                        </div>


                        ${
                            field.type === "select"
                                ? `
                                    <div class="form-field-options">

                                        <label>
                                            Dropdown Options
                                        </label>

                                        <input
                                            type="text"
                                            class="form-field-options-input"
                                            data-id="${escapeHTML(field.id)}"
                                            value="${escapeHTML(
                                                (field.options || []).join(", ")
                                            )}"
                                            placeholder="Option 1, Option 2, Option 3"
                                        >

                                        <small>
                                            Separate options with commas.
                                        </small>

                                    </div>
                                `
                                : ""
                        }


                        <label class="checkbox-label">

                            <input
                                type="checkbox"
                                class="form-field-required"
                                data-id="${escapeHTML(field.id)}"
                                ${field.required ? "checked" : ""}
                            >

                            <span>
                                Required field
                            </span>

                        </label>

                    </div>
                `;

            }
        ).join("");


    attachFormBuilderEvents();
}


// ==========================================================
// FORM BUILDER EVENTS
// ==========================================================

function attachFormBuilderEvents() {

    document
        .querySelectorAll(".remove-form-field")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    removeServiceFormField(
                        button.dataset.id
                    );

                }
            );

        });


    document
        .querySelectorAll(".form-field-type")
        .forEach(select => {

            select.addEventListener(
                "change",
                () => {

                    updateServiceFormField(
                        select.dataset.id,
                        "type",
                        select.value
                    );

                    renderFormBuilder();

                }
            );

        });


    document
        .querySelectorAll(".form-field-name")
        .forEach(input => {

            input.addEventListener(
                "input",
                () => {

                    updateServiceFormField(
                        input.dataset.id,
                        "name",
                        input.value
                    );

                }
            );

        });


    document
        .querySelectorAll(".form-field-label")
        .forEach(input => {

            input.addEventListener(
                "input",
                () => {

                    updateServiceFormField(
                        input.dataset.id,
                        "label",
                        input.value
                    );

                }
            );

        });


    document
        .querySelectorAll(".form-field-placeholder")
        .forEach(input => {

            input.addEventListener(
                "input",
                () => {

                    updateServiceFormField(
                        input.dataset.id,
                        "placeholder",
                        input.value
                    );

                }
            );

        });


    document
        .querySelectorAll(".form-field-required")
        .forEach(input => {

            input.addEventListener(
                "change",
                () => {

                    updateServiceFormField(
                        input.dataset.id,
                        "required",
                        input.checked
                    );

                    renderFormBuilder();

                }
            );

        });


    document
        .querySelectorAll(".form-field-options-input")
        .forEach(input => {

            input.addEventListener(
                "input",
                () => {

                    const field =
                        serviceFormFields.find(
                            item =>
                                item.id ===
                                input.dataset.id
                        );

                    if (!field) {
                        return;
                    }

                    field.options =
                        input.value
                            .split(",")
                            .map(option =>
                                option.trim()
                            )
                            .filter(Boolean);

                    renderFormPreview();

                }
            );

        });

}


// ==========================================================
// FORM PREVIEW
// ==========================================================

function renderFormPreview() {

    if (!formPreview) {
        return;
    }


    if (!serviceFormFields.length) {

        formPreview.innerHTML = `
            <div class="form-preview-empty">
                Add fields to see the customer form preview.
            </div>
        `;

        return;
    }


    formPreview.innerHTML =
        serviceFormFields.map(
            field => {

                const label =
                    field.label ||
                    field.name ||
                    "Untitled Field";


                const placeholder =
                    field.placeholder ||
                    `Enter ${label.toLowerCase()}`;


                const required =
                    field.required
                        ? `<span class="required-star">*</span>`
                        : "";


                let inputHTML;


                if (field.type === "textarea") {

                    inputHTML = `
                        <textarea
                            placeholder="${escapeHTML(
                                placeholder
                            )}"
                            rows="4"
                            disabled
                        ></textarea>
                    `;

                } else if (field.type === "select") {

                    const options =
                        field.options?.length
                            ? field.options
                            : [
                                "Option 1",
                                "Option 2"
                            ];


                    inputHTML = `
                        <select disabled>

                            <option value="">
                                Select ${escapeHTML(label)}
                            </option>

                            ${options.map(
                                option => `
                                    <option>
                                        ${escapeHTML(option)}
                                    </option>
                                `
                            ).join("")}

                        </select>
                    `;

                } else {

                    inputHTML = `
                        <input
                            type="${escapeHTML(field.type)}"
                            placeholder="${escapeHTML(
                                placeholder
                            )}"
                            disabled
                        >
                    `;

                }


                return `
                    <div class="preview-form-group">

                        <label>
                            ${escapeHTML(label)}
                            ${required}
                        </label>

                        ${inputHTML}

                    </div>
                `;

            }
        ).join("");
}


// ==========================================================
// LOAD EXISTING FORM SCHEMA
// ==========================================================

function loadServiceFormSchema(
    schema
) {

    serviceFormFields = [];


    if (!schema) {

        renderFormBuilder();

        renderFormPreview();

        return;
    }


    try {

        let parsed =
            schema;


        if (typeof schema === "string") {
            parsed =
                JSON.parse(schema);
        }


        if (Array.isArray(parsed)) {

            serviceFormFields =
                parsed.map(field => ({
                    id:
                        field.id ||
                        `field_${Date.now()}_${Math.random()
                            .toString(36)
                            .substring(2, 8)}`,

                    type:
                        field.type ||
                        "text",

                    name:
                        field.name ||
                        "",

                    label:
                        field.label ||
                        "",

                    placeholder:
                        field.placeholder ||
                        "",

                    required:
                        field.required !== false,

                    options:
                        Array.isArray(field.options)
                            ? field.options
                            : []
                }));

        } else if (
            Array.isArray(parsed.fields)
        ) {

            serviceFormFields =
                parsed.fields.map(field => ({
                    id:
                        field.id ||
                        `field_${Date.now()}_${Math.random()
                            .toString(36)
                            .substring(2, 8)}`,

                    type:
                        field.type ||
                        "text",

                    name:
                        field.name ||
                        "",

                    label:
                        field.label ||
                        "",

                    placeholder:
                        field.placeholder ||
                        "",

                    required:
                        field.required !== false,

                    options:
                        Array.isArray(field.options)
                            ? field.options
                            : []
                }));

        }

    } catch (error) {

        console.error(
            "Invalid form schema:",
            error
        );

        serviceFormFields = [];

    }


    renderFormBuilder();

    renderFormPreview();
}


// ==========================================================
// GET FORM SCHEMA
// ==========================================================

function getServiceFormSchema() {

    return serviceFormFields.map(
        (field, index) => {

            return {
                id:
                    field.id ||
                    `field_${index + 1}`,

                type:
                    field.type || "text",

                name:
                    field.name ||
                    `field_${index + 1}`,

                label:
                    field.label ||
                    field.name ||
                    `Field ${index + 1}`,

                placeholder:
                    field.placeholder || "",

                required:
                    Boolean(field.required),

                options:
                    field.type === "select"
                        ? (
                            Array.isArray(
                                field.options
                            )
                                ? field.options
                                : []
                        )
                        : []
            };

        }
    );
}


// ==========================================================
// ADD FIELD BUTTONS
// ==========================================================

if (addFormFieldButton) {

    addFormFieldButton.addEventListener(
        "click",
        addServiceFormField
    );

}


if (addFirstFormFieldButton) {

    addFirstFormFieldButton.addEventListener(
        "click",
        addServiceFormField
    );

}

// ==========================================================
// ADD SERVICE
// ==========================================================

if (addServiceButton) {

    addServiceButton.addEventListener(
        "click",
        () => {

            openAddServiceModal();

        }
    );

}


function openAddServiceModal() {

    if (serviceModalTitle) {
        serviceModalTitle.textContent =
            "Add Service";
    }


    if (serviceForm) {
        serviceForm.reset();
    }


    if (serviceId) {
        serviceId.value = "";
    }


    if (serviceActive) {
        serviceActive.checked = true;
    }


    serviceFormFields = [];


    renderFormBuilder();

    renderFormPreview();


    if (serviceMessage) {

        serviceMessage.textContent = "";

        serviceMessage.className =
            "form-message";

    }


    if (serviceModal) {

        serviceModal.classList.add("active");

        serviceModal.style.display = "flex";

    }

}


// ==========================================================
// EDIT SERVICE
// ==========================================================

function openEditServiceModal(
    service
) {

    if (serviceModalTitle) {

        serviceModalTitle.textContent =
            "Edit Service";

    }


    if (serviceId) {

        serviceId.value =
            service.id;

    }


    if (serviceName) {

        serviceName.value =
            service.name || "";

    }


    if (serviceDescription) {

        serviceDescription.value =
            service.description || "";

    }


    if (servicePrice) {

        servicePrice.value =
            service.price ?? "";

    }


    if (serviceActive) {

        serviceActive.checked =
            service.active ??
            service.isActive ??
            true;

    }


    if (serviceMessage) {

        serviceMessage.textContent =
            "";

        serviceMessage.className =
            "form-message";

    }


    if (serviceModal) {

        serviceModal.classList.add(
            "active"
        );

        serviceModal.style.display =
            "flex";

    }

}


// ==========================================================
// CLOSE SERVICE MODAL
// ==========================================================

function closeServiceModalWindow() {

    if (serviceModal) {

        serviceModal.classList.remove(
            "active"
        );

        serviceModal.style.display =
            "none";

    }

}


if (closeServiceModal) {

    closeServiceModal.addEventListener(
        "click",
        closeServiceModalWindow
    );

}


if (serviceModal) {

    serviceModal.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                serviceModal
            ) {

                closeServiceModalWindow();

            }

        }
    );

}


// ==========================================================
// SAVE SERVICE
// ==========================================================

if (serviceForm) {

    serviceForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            const id =
                serviceId?.value;


            const name =
                serviceName?.value.trim();


            const description =
                serviceDescription?.value.trim();


            const price =
                Number(
                    servicePrice?.value
                );


            const active =
                serviceActive?.checked ??
                true;


            if (!name) {

                showServiceMessage(
                    "Please enter a service name.",
                    false
                );

                return;

            }


            if (
                !Number.isFinite(price) ||
                price < 0
            ) {

                showServiceMessage(
                    "Please enter a valid price.",
                    false
                );

                return;

            }


            saveServiceButton.disabled =
                true;

            saveServiceButton.textContent =
                "Saving...";


            try {

               const payload = {
    name,
    description,
    price,
    active,
    formSchema: getServiceFormSchema()
};


                let data;


                if (id) {

                    data =
                        await apiRequest(
                            `/admin/services/${id}`,
                            {
                                method: "PATCH",

                                body:
                                    JSON.stringify(
                                        payload
                                    )
                            }
                        );

                } else {

                    data =
                        await apiRequest(
                            "/admin/services",
                            {
                                method: "POST",

                                body:
                                    JSON.stringify(
                                        payload
                                    )
                            }
                        );

                }


                console.log(
                    "Service saved:",
                    data
                );


                showToast(
                    id
                        ? "Service updated successfully."
                        : "Service created successfully."
                );


                closeServiceModalWindow();

                await loadServices();


            } catch (error) {

                console.error(
                    "Save service error:",
                    error
                );


                showServiceMessage(
                    error.message ||
                    "Failed to save service.",
                    false
                );

            } finally {

                saveServiceButton.disabled =
                    false;

                saveServiceButton.textContent =
                    "Save Service";

            }

        }
    );

}


// ==========================================================
// PAYMENTS
// ==========================================================

async function loadPayments() {

    if (!paymentsTableBody) {
        return;
    }


    paymentsTableBody.innerHTML = `
        <tr>
            <td colspan="8" class="loading-cell">
                Loading payments...
            </td>
        </tr>
    `;


    try {

        const data =
            await apiRequest(
                "/admin/payments"
            );


        const payments =
            extractArray(
                data,
                [
                    "payments",
                    "data"
                ]
            );


        renderPayments(
            payments
        );


    } catch (error) {

        console.error(
            "Payments error:",
            error
        );


        paymentsTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="loading-cell">
                    ${escapeHTML(
                        error.message ||
                        "Failed to load payments."
                    )}
                </td>
            </tr>
        `;

    }

}


// ==========================================================
// RENDER PAYMENTS
// ==========================================================

function renderPayments(
    payments
) {

    if (!paymentsTableBody) {
        return;
    }


    if (!payments.length) {

        paymentsTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="loading-cell">
                    No payments found.
                </td>
            </tr>
        `;

        return;

    }


    paymentsTableBody.innerHTML =
        payments.map(payment => {

            const order =
                payment.order ||
                {};


            const customer =
                order.user?.name ||
                payment.user?.name ||
                "Unknown";


            const amount =
                Number(
                    payment.amount ||
                    0
                );


            const status =
                String(
                    payment.status ||
                    "PENDING"
                ).toUpperCase();


            const date =
                payment.createdAt
                    ? formatDate(
                        payment.createdAt
                    )
                    : "-";


            return `
                <tr>

                    <td>
                        ${escapeHTML(
                            String(
                                payment.id ?? "-"
                            )
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            order.orderNumber ||
                            order.id ||
                            "-"
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            customer
                        )}
                    </td>

                    <td>
                        ${formatCurrency(
                            amount
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            payment.provider ||
                            "Razorpay"
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            payment.transactionId ||
                            payment.razorpayPaymentId ||
                            "-"
                        )}
                    </td>

                    <td>
                        <span class="status-badge">
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>
                        ${escapeHTML(date)}
                    </td>

                </tr>
            `;

        }).join("");

}


// ==========================================================
// REFRESH BUTTONS
// ==========================================================

if (refreshDashboard) {

    refreshDashboard.addEventListener(
        "click",
        async () => {

            refreshDashboard.disabled =
                true;

            try {

                await loadDashboard();

                showToast(
                    "Dashboard refreshed."
                );

            } finally {

                refreshDashboard.disabled =
                    false;

            }

        }
    );

}


if (refreshOrders) {

    refreshOrders.addEventListener(
        "click",
        async () => {

            refreshOrders.disabled =
                true;

            try {

                await loadOrders();

                showToast(
                    "Orders refreshed."
                );

            } finally {

                refreshOrders.disabled =
                    false;

            }

        }
    );

}


if (refreshUsers) {

    refreshUsers.addEventListener(
        "click",
        async () => {

            refreshUsers.disabled =
                true;

            try {

                await loadUsers();

                showToast(
                    "Users refreshed."
                );

            } finally {

                refreshUsers.disabled =
                    false;

            }

        }
    );

}


if (refreshServices) {

    refreshServices.addEventListener(
        "click",
        async () => {

            refreshServices.disabled =
                true;

            try {

                await loadServices();

                showToast(
                    "Services refreshed."
                );

            } finally {

                refreshServices.disabled =
                    false;

            }

        }
    );

}


if (refreshPayments) {

    refreshPayments.addEventListener(
        "click",
        async () => {

            refreshPayments.disabled =
                true;

            try {

                await loadPayments();

                showToast(
                    "Payments refreshed."
                );

            } finally {

                refreshPayments.disabled =
                    false;

            }

        }
    );

}


// ==========================================================
// HELPERS
// ==========================================================

function extractArray(
    data,
    keys
) {

    if (Array.isArray(data)) {
        return data;
    }


    for (const key of keys) {

        if (
            Array.isArray(
                data?.[key]
            )
        ) {

            return data[key];

        }

    }


    return [];

}


// ==========================================================
// CURRENCY
// ==========================================================

function formatCurrency(
    amount
) {

    const number =
        Number(amount) || 0;


    return new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }
    ).format(number);

}


// ==========================================================
// DATE
// ==========================================================

function formatDate(
    date
) {

    const parsed =
        new Date(date);


    if (
        Number.isNaN(
            parsed.getTime()
        )
    ) {

        return "-";

    }


    return parsed.toLocaleString(
        "en-IN",
        {
            dateStyle: "medium",
            timeStyle: "short"
        }
    );

}


// ==========================================================
// ESCAPE HTML
// ==========================================================

function escapeHTML(
    value
) {

    return String(
        value ?? ""
    )
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );

}


// ==========================================================
// SERVICE MESSAGE
// ==========================================================

function showServiceMessage(
    message,
    success
) {

    if (!serviceMessage) {
        return;
    }


    serviceMessage.textContent =
        message;


    serviceMessage.className =
        success
            ? "form-message success"
            : "form-message error";

}


// ==========================================================
// TOAST
// ==========================================================

function showToast(
    message
) {

    if (!toast) {

        alert(message);

        return;

    }


    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        window.risxToastTimer
    );


    window.risxToastTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            3000
        );

}


// ==========================================================
// INITIALIZATION
// ==========================================================

console.log(
    "%cRISXPortal ADMIN",
    "color:#00e5ff;font-size:22px;font-weight:bold;"
);

console.log(
    "%cAdmin authenticated successfully.",
    "color:#8b5cf6;font-size:14px;"
);

console.log(
    "Admin user:",
    user
);


// ==========================================================
// INITIAL LOAD
// ==========================================================

loadDashboard();
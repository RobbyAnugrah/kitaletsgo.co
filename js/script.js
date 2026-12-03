// ========================================
// 1. FILTER KATEGORI & PENCARIAN PRODUK
// ========================================
const categoryButtons = document.querySelectorAll(".category-btn");
const productCards = document.querySelectorAll(".product-card");
const productButtons = document.querySelectorAll(".product-list .product-button");
const searchProduct = document.getElementById("searchProduct");
const emptySearchMessage = document.getElementById("emptySearchMessage");

let selectedCategory = "all";

function filterProducts() {
    const keyword = searchProduct.value.toLowerCase().trim();
    let visibleProducts = 0;

    productCards.forEach(function(card) {
        const productName = card.querySelector("h3").textContent.toLowerCase();
        const productDesc = card.querySelector("p").textContent.toLowerCase();
        const cardCategory = card.dataset.category;

        const matchCategory =
            selectedCategory === "all" || cardCategory === selectedCategory;

        const matchKeyword =
            productName.includes(keyword) || productDesc.includes(keyword);

        if (matchCategory && matchKeyword) {
            card.style.display = "flex";
            visibleProducts++;
        } else {
            card.style.display = "none";
        }
    });

    if (emptySearchMessage) {
        emptySearchMessage.style.display = visibleProducts === 0 ? "block" : "none";
    }
}

categoryButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        selectedCategory = button.dataset.category;

        categoryButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        filterProducts();
    });
});

searchProduct.addEventListener("input", filterProducts);

// ========================================
// 2. MODAL PRODUK & KALKULASI SEWA / BELI
// ========================================
const productModal = document.getElementById("productModal");
const closeModal = document.getElementById("closeModal");
const modalName = document.getElementById("modalName");
const modalDescription = document.getElementById("modalDescription");
const modalPrice = document.getElementById("modalPrice");
const modalStock = document.getElementById("modalStock");
const rentalStart = document.getElementById("rentalStart");
const rentalEnd = document.getElementById("rentalEnd");
const rentalQuantity = document.getElementById("rentalQuantity");
const rentalTotal = document.getElementById("rentalTotal");
const addToCart = document.getElementById("addToCart");
const modalMessage = document.getElementById("modalMessage");

const modalLabel = document.getElementById("modalLabel");
const modalPricelistImg = document.getElementById("modalPricelistImg");
const modalRentalFields = document.getElementById("modalRentalFields");
const modalDateFields = document.getElementById("modalDateFields");
const totalLabel = document.getElementById("totalLabel");

let selectedPrice = 0;
let selectedStock = 0;
let selectedProductType = "rent"; // "rent", "sale", atau "pricelist"
let cart = [];

function setMinRentalDates() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayStr = yyyy + "-" + mm + "-" + dd;

    rentalStart.min = todayStr;
    rentalEnd.min = todayStr;
}

rentalStart.addEventListener("change", function() {
    if (rentalStart.value) {
        const startDate = new Date(rentalStart.value);
        startDate.setDate(startDate.getDate() + 1);
        const yyyy = startDate.getFullYear();
        const mm = String(startDate.getMonth() + 1).padStart(2, "0");
        const dd = String(startDate.getDate()).padStart(2, "0");
        const nextDayStr = yyyy + "-" + mm + "-" + dd;

        rentalEnd.min = nextDayStr;
        if (rentalEnd.value && rentalEnd.value <= rentalStart.value) {
            rentalEnd.value = nextDayStr;
        }
    }
    calculateRentalTotal();
});

productButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        modalName.textContent = button.dataset.name;
        modalDescription.textContent = button.dataset.description;
        selectedProductType = button.dataset.type || "rent";

        if (selectedProductType === "pricelist") {
            modalLabel.textContent = "BROSUR DAFTAR HARGA";
            modalPricelistImg.src = button.dataset.image;
            modalPricelistImg.style.display = "block";
            modalRentalFields.style.display = "none";
        } else {
            modalPricelistImg.style.display = "none";
            modalRentalFields.style.display = "block";

            selectedPrice = Number(button.dataset.price);
            selectedStock = Number(button.dataset.stock);
            modalStock.textContent = "Stok tersedia: " + selectedStock + " unit";
            rentalQuantity.value = 1;
            rentalQuantity.max = selectedStock;
            modalMessage.textContent = "";

            if (selectedProductType === "sale") {
                modalLabel.textContent = "PRODUK JUAL (HAK MILIK)";
                modalPrice.textContent =
                    "Rp" + selectedPrice.toLocaleString("id-ID") + " / pcs (Harga Jual)";
                modalDateFields.style.display = "none";
                totalLabel.textContent = "Total Beli:";
                calculateRentalTotal();
            } else {
                modalLabel.textContent = "DETAIL ALAT SEWA";
                modalPrice.textContent =
                    "Rp" + selectedPrice.toLocaleString("id-ID") + " / hari";
                modalDateFields.style.display = "block";
                totalLabel.textContent = "Total Sewa:";
                setMinRentalDates();
                rentalStart.value = "";
                rentalEnd.value = "";
                rentalTotal.textContent = "Rp0";
            }
        }

        productModal.style.display = "flex";
    });
});

closeModal.addEventListener("click", function() {
    productModal.style.display = "none";
});

window.addEventListener("click", function(event) {
    if (event.target === productModal) {
        productModal.style.display = "none";
    }
});

function calculateRentalTotal() {
    const quantity = Number(rentalQuantity.value) || 0;

    // Produk jual (beli putus): harga x jumlah unit
    if (selectedProductType === "sale") {
        if (quantity < 1) {
            rentalTotal.textContent = "Rp0";
            return 0;
        }
        const total = selectedPrice * quantity;
        rentalTotal.textContent = "Rp" + total.toLocaleString("id-ID");
        return total;
    }

    // Alat sewa: selisih hari x harga harian x jumlah unit
    const start = new Date(rentalStart.value);
    const end = new Date(rentalEnd.value);

    if (!rentalStart.value || !rentalEnd.value || quantity < 1) {
        rentalTotal.textContent = "Rp0";
        return 0;
    }

    const difference = (end - start) / (1000 * 60 * 60 * 24);
    if (difference <= 0) {
        rentalTotal.textContent = "Tanggal selesai harus setelah tanggal mulai";
        return 0;
    }

    const total = difference * selectedPrice * quantity;
    rentalTotal.textContent = "Rp" + total.toLocaleString("id-ID");
    return total;
}

rentalEnd.addEventListener("change", calculateRentalTotal);
rentalQuantity.addEventListener("input", calculateRentalTotal);

addToCart.addEventListener("click", function() {
    const quantity = Number(rentalQuantity.value);
    const total = calculateRentalTotal();

    if (quantity < 1) {
        modalMessage.textContent = "Jumlah barang minimal 1 unit.";
        return;
    }

    if (quantity > selectedStock) {
        modalMessage.textContent = "Jumlah melebihi stok tersedia (" + selectedStock + " unit).";
        return;
    }

    if (selectedProductType === "sale") {
        cart.push({
            type: "sale",
            name: modalName.textContent,
            price: selectedPrice,
            start: "-",
            end: "-",
            days: 0,
            quantity: quantity,
            subtotal: total
        });
    } else {
        if (!rentalStart.value || !rentalEnd.value) {
            modalMessage.textContent = "Silakan pilih tanggal mulai dan selesai sewa terlebih dahulu.";
            return;
        }
        if (total <= 0) {
            modalMessage.textContent = "Tanggal selesai sewa harus setelah tanggal mulai.";
            return;
        }

        const start = new Date(rentalStart.value);
        const end = new Date(rentalEnd.value);
        const days = (end - start) / (1000 * 60 * 60 * 24);

        cart.push({
            type: "rent",
            name: modalName.textContent,
            price: selectedPrice,
            start: rentalStart.value,
            end: rentalEnd.value,
            days: days,
            quantity: quantity,
            subtotal: total
        });
    }

    renderCart();
    productModal.style.display = "none";
    openCartDrawer();
});

// ========================================
// 3. VALIDASI STOK & BENTROK JADWAL
// ========================================
let pendingOrders = JSON.parse(
    localStorage.getItem("kitaletsgoPendingOrders") || "[]"
);

function savePendingOrders() {
    localStorage.setItem(
        "kitaletsgoPendingOrders",
        JSON.stringify(pendingOrders)
    );
}

function datesOverlap(startA, endA, startB, endB) {
    const startDateA = new Date(startA);
    const endDateA = new Date(endA);
    const startDateB = new Date(startB);
    const endDateB = new Date(endB);

    return startDateA <= endDateB && endDateA >= startDateB;
}

function validateOrderStock(order) {
    const reservations = JSON.parse(
        localStorage.getItem("kitaletsgoReservations") || "[]"
    );

    const stockMap = {};

    productButtons.forEach(function(button) {
        if (button.dataset.stock) {
            stockMap[button.dataset.name] = Number(button.dataset.stock);
        }
    });

    for (let i = 0; i < order.items.length; i++) {
        const item = order.items[i];
        const maxStock = stockMap[item.name] || 0;

        const reservedQuantity = reservations
            .filter(function(r) {
                if (r.name !== item.name || r.status !== "Terkonfirmasi") {
                    return false;
                }
                if (item.type === "sale" || r.type === "sale") {
                    return true;
                }
                return datesOverlap(item.start, item.end, r.start, r.end);
            })
            .reduce(function(sum, r) {
                return sum + r.quantity;
            }, 0);

        if (reservedQuantity + item.quantity > maxStock) {
            const remainingStock = Math.max(0, maxStock - reservedQuantity);
            if (item.type === "sale") {
                return (
                    "Stok jual " + item.name + " tidak mencukupi. " +
                    "Sisa stok: " + remainingStock + " pcs."
                );
            }
            return (
                "Stok " + item.name + " tidak mencukupi untuk tanggal " +
                item.start + " s/d " + item.end +
                ". Sisa stok tersedia: " + remainingStock + " unit."
            );
        }
    }

    return null;
}

// ========================================
// 4. PANEL ADMIN & RIWAYAT PESANAN
// ========================================
function formatWhatsAppLink(phone) {
    let cleaned = String(phone || "").replace(/\D/g, "");
    if (cleaned.startsWith("0")) {
        cleaned = "62" + cleaned.slice(1);
    }
    return "https://wa.me/" + cleaned;
}

function formatItemSummary(item) {
    if (item.type === "sale") {
        return item.name + " [BELI] (" + item.quantity + " pcs)";
    }
    return item.name + " [SEWA] (" + item.quantity + " unit, " + item.start + " s/d " + item.end + ")";
}

function renderAdminOrders() {
    const adminOrders = document.getElementById("adminOrders");
    adminOrders.innerHTML = "";

    const waitingOrders = pendingOrders.filter(function(order) {
        return order.status === "Menunggu Konfirmasi Admin";
    });

    const pendingBadge = document.getElementById("pendingBadge");
    if (pendingBadge) {
        pendingBadge.textContent = waitingOrders.length;
    }

    if (waitingOrders.length === 0) {
        adminOrders.innerHTML =
            "<p>Tidak ada pesanan yang menunggu konfirmasi.</p>";
        return;
    }

    waitingOrders.forEach(function(order) {
        const card = document.createElement("div");
        card.className = "cart-item";

        const detail = document.createElement("div");
        const title = document.createElement("h3");
        const contactInfo = document.createElement("p");
        const addressInfo = document.createElement("p");
        const items = document.createElement("p");
        const total = document.createElement("p");

        title.textContent = order.nama + " (" + order.id + ")";

        contactInfo.innerHTML =
            "<strong>WhatsApp:</strong> <a href='" +
            formatWhatsAppLink(order.nomor) +
            "' target='_blank' class='wa-customer-link'>" +
            (order.nomor || "-") + " (Hubungi)</a>";

        addressInfo.innerHTML =
            "<strong>Alamat:</strong> " + (order.alamat || "-");

        items.innerHTML =
            "<strong>Rincian Pesanan:</strong> " +
            order.items.map(formatItemSummary).join("; ");

        total.innerHTML =
            "<strong>Total Pembayaran:</strong> Rp" +
            order.total.toLocaleString("id-ID");

        detail.appendChild(title);
        detail.appendChild(contactInfo);
        detail.appendChild(addressInfo);
        detail.appendChild(items);
        detail.appendChild(total);

        const actionContainer = document.createElement("div");
        actionContainer.className = "admin-actions";

        const confirmButton = document.createElement("button");
        confirmButton.textContent = "Konfirmasi";
        confirmButton.className = "btn-confirm-order";

        confirmButton.addEventListener("click", function() {
            if (order.status !== "Menunggu Konfirmasi Admin") {
                alert("Pesanan ini sudah diproses sebelumnya.");
                return;
            }

            const stockError = validateOrderStock(order);
            if (stockError) {
                alert(stockError);
                return;
            }

            const reservations = JSON.parse(
                localStorage.getItem("kitaletsgoReservations") || "[]"
            );

            order.items.forEach(function(item) {
                reservations.push({
                    ...item,
                    orderId: order.id,
                    customerName: order.nama,
                    status: "Terkonfirmasi"
                });
            });

            localStorage.setItem(
                "kitaletsgoReservations",
                JSON.stringify(reservations)
            );

            order.status = "Terkonfirmasi";
            savePendingOrders();
            renderAdminOrders();
            renderOrderHistory();

            alert("Pesanan berhasil dikonfirmasi!");
        });

        const rejectButton = document.createElement("button");
        rejectButton.textContent = "Tolak";
        rejectButton.className = "btn-reject-order";

        rejectButton.addEventListener("click", function() {
            const yakin = confirm(
                "Yakin ingin menolak pesanan " + order.id + "?"
            );

            if (!yakin) {
                return;
            }

            order.status = "Ditolak";
            savePendingOrders();
            renderAdminOrders();
            renderOrderHistory();

            alert("Pesanan telah ditolak.");
        });

        actionContainer.appendChild(confirmButton);
        actionContainer.appendChild(rejectButton);

        card.appendChild(detail);
        card.appendChild(actionContainer);

        adminOrders.appendChild(card);
    });
}

function renderOrderHistory() {
    const historyOrders = document.getElementById("historyOrders");
    const filterStatus = document.getElementById("filterStatus");

    historyOrders.innerHTML = "";

    const selectedStatus = filterStatus.value;

    const filteredOrders = pendingOrders.filter(function(order) {
        return (
            selectedStatus === "Semua" ||
            order.status === selectedStatus
        );
    });

    if (filteredOrders.length === 0) {
        historyOrders.innerHTML =
            "<p>Tidak ada pesanan dengan status tersebut.</p>";
        return;
    }

    filteredOrders.slice().reverse().forEach(function(order) {
        const card = document.createElement("div");
        card.className = "cart-item";

        const details = document.createElement("div");
        const title = document.createElement("h3");
        const statusBadge = document.createElement("span");
        const contactInfo = document.createElement("p");
        const items = document.createElement("p");
        const total = document.createElement("strong");

        title.textContent = order.nama + " — " + order.id + " ";

        statusBadge.textContent = order.status;
        statusBadge.className = "status-badge";
        if (order.status === "Terkonfirmasi") {
            statusBadge.classList.add("badge-confirmed");
        } else if (order.status === "Ditolak" || order.status === "Dibatalkan") {
            statusBadge.classList.add("badge-rejected");
        } else {
            statusBadge.classList.add("badge-waiting");
        }
        title.appendChild(statusBadge);

        contactInfo.textContent =
            "WA: " + (order.nomor || "-") + " | Alamat: " + (order.alamat || "-");

        items.textContent = order.items.map(formatItemSummary).join("; ");

        total.textContent =
            "Total: Rp" + order.total.toLocaleString("id-ID");

        details.appendChild(title);
        details.appendChild(contactInfo);
        details.appendChild(items);
        details.appendChild(total);

        card.appendChild(details);
        historyOrders.appendChild(card);
    });
}

const filterStatusEl = document.getElementById("filterStatus");
if (filterStatusEl) {
    filterStatusEl.addEventListener("change", renderOrderHistory);
}

renderAdminOrders();
renderOrderHistory();

// ========================================
// 5. KERANJANG BELANJA & CHECKOUT WHATSAPP
// ========================================
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const checkoutForm = document.getElementById("checkoutForm");
const orderStatus = document.getElementById("orderStatus");

function renderCart() {
    cartCount.textContent = cart.length;
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Keranjang masih kosong.</p>";
        cartTotal.textContent = "Rp0";
        return;
    }

    cart.forEach(function(item, index) {
        const card = document.createElement("div");
        card.className = "cart-item";

        const info = document.createElement("div");
        const title = document.createElement("h3");
        const detail = document.createElement("p");

        title.textContent = item.name;
        if (item.type === "sale") {
            detail.textContent =
                "[BELI] " + item.quantity + " pcs × Rp" +
                item.price.toLocaleString("id-ID") +
                " = Rp" + item.subtotal.toLocaleString("id-ID");
        } else {
            detail.textContent =
                "[SEWA] " + item.start + " s/d " + item.end +
                " (" + item.days + " hari, " + item.quantity + " unit) - Rp" +
                item.subtotal.toLocaleString("id-ID");
        }

        info.appendChild(title);
        info.appendChild(detail);

        const removeButton = document.createElement("button");
        removeButton.textContent = "Hapus";
        removeButton.className = "remove-btn";

        removeButton.addEventListener("click", function() {
            cart.splice(index, 1);
            renderCart();
        });

        card.appendChild(info);
        card.appendChild(removeButton);
        cartItems.appendChild(card);
    });

    const grandTotal = cart.reduce(function(sum, item) {
        return sum + item.subtotal;
    }, 0);

    cartTotal.textContent = "Rp" + grandTotal.toLocaleString("id-ID");
}

checkoutForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        orderStatus.innerHTML = "<p style='color: #dc2626;'>Keranjang masih kosong. Silakan pilih produk terlebih dahulu.</p>";
        return;
    }

    const nama = document.getElementById("customerName").value.trim();
    const nomor = document.getElementById("customerPhone").value.trim();
    const alamat = document.getElementById("customerAddress").value.trim();

    const grandTotal = cart.reduce(function(sum, item) {
        return sum + item.subtotal;
    }, 0);

    const orderId = "ORD-" + Date.now();

    const newOrder = {
        id: orderId,
        nama: nama,
        nomor: nomor,
        alamat: alamat,
        items: cart.slice(),
        total: grandTotal,
        status: "Menunggu Konfirmasi Admin"
    };

    pendingOrders.push(newOrder);
    savePendingOrders();
    renderAdminOrders();
    renderOrderHistory();

    const itemText = cart.map(function(item, index) {
        if (item.type === "sale") {
            return (index + 1) + ". " + item.name +
                " [BELI] (" + item.quantity + " pcs) = Rp" +
                item.subtotal.toLocaleString("id-ID");
        }
        return (index + 1) + ". " + item.name +
            " [SEWA] (" + item.start + " s/d " + item.end +
            ", " + item.days + " hari, " + item.quantity + " unit) = Rp" +
            item.subtotal.toLocaleString("id-ID");
    }).join("\n");

    const message =
        "Halo Admin Kitaletsgo.co,\n\n" +
        "Saya ingin mengajukan pesanan:\n" +
        "ID Pesanan: " + orderId + "\n" +
        "Nama: " + nama + "\n" +
        "No. WhatsApp: " + nomor + "\n" +
        "Alamat/Catatan: " + alamat + "\n\n" +
        "Rincian Pesanan:\n" +
        itemText + "\n\n" +
        "Total Keseluruhan: Rp" + grandTotal.toLocaleString("id-ID") + "\n\n" +
        "Mohon konfirmasi ketersediaan stok. Terima kasih.";

    // Kosongkan keranjang & form setelah checkout
    cart = [];
    renderCart();
    checkoutForm.reset();

    orderStatus.innerHTML =
        "<div class='order-success-box'>" +
        "<strong>Pesanan Berhasil Dikirim!</strong><br>" +
        "ID Pesanan: <b>" + orderId + "</b><br>" +
        "Status: <i>Menunggu Konfirmasi Admin</i>" +
        "</div>";

    const whatsappUrl =
        "https://wa.me/6287722863535?text=" + encodeURIComponent(message);

    window.open(whatsappUrl, "_blank");
});

// ========================================
// 6. NAVIGASI SLIDE-OVER DRAWER & PANEL ADMIN
// ========================================
const storefrontView = document.getElementById("storefrontView");
const adminView = document.getElementById("adminView");
const openAdminBtn = document.getElementById("openAdminBtn");
const backToStoreBtn = document.getElementById("backToStoreBtn");
const navHomeLogo = document.getElementById("navHomeLogo");
const navStoreLinks = document.querySelectorAll(".nav-store-link");

const openCartBtn = document.getElementById("openCartBtn");
const closeCartDrawerBtn = document.getElementById("closeCartDrawer");
const cartDrawerOverlay = document.getElementById("cartDrawerOverlay");

function openCartDrawer() {
    cartDrawerOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeCartDrawer() {
    cartDrawerOverlay.classList.remove("active");
    document.body.style.overflow = "";
}

openCartBtn.addEventListener("click", function() {
    renderCart();
    openCartDrawer();
});

closeCartDrawerBtn.addEventListener("click", closeCartDrawer);

cartDrawerOverlay.addEventListener("click", function(event) {
    if (event.target === cartDrawerOverlay) {
        closeCartDrawer();
    }
});

// Buka Panel Admin (dengan proteksi PIN)
openAdminBtn.addEventListener("click", function() {
    const pin = prompt("Masukkan PIN Admin (default: 1234):");
    if (pin !== "1234") {
        if (pin !== null) {
            alert("PIN salah! Akses ditolak.");
        }
        return;
    }

    storefrontView.style.display = "none";
    adminView.style.display = "block";
    renderAdminOrders();
    renderOrderHistory();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// Kembali ke halaman pelanggan
function showStorefront() {
    adminView.style.display = "none";
    storefrontView.style.display = "block";
}

backToStoreBtn.addEventListener("click", function() {
    showStorefront();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

navHomeLogo.addEventListener("click", showStorefront);

navStoreLinks.forEach(function(link) {
    link.addEventListener("click", showStorefront);
});

// Tab Switcher di dalam Panel Admin
const adminTabButtons = document.querySelectorAll(".admin-tab-btn");
const adminTabContents = document.querySelectorAll(".admin-tab-content");

adminTabButtons.forEach(function(tabBtn) {
    tabBtn.addEventListener("click", function() {
        adminTabButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });
        adminTabContents.forEach(function(content) {
            content.style.display = "none";
        });

        tabBtn.classList.add("active");
        const targetId = tabBtn.dataset.tab;
        document.getElementById(targetId).style.display = "block";
    });
});

// ========================================
// 7. NAVIGASI TOMBOL PANAH CAROUSEL MOBILE
// ========================================
const productListEl = document.querySelector(".product-list");
const prevCatalogBtn = document.getElementById("prevCatalogBtn");
const nextCatalogBtn = document.getElementById("nextCatalogBtn");

function scrollCatalog(direction) {
    if (!productListEl) return;

    productListEl.style.scrollSnapType = "none";

    productListEl.scrollBy({
        left: direction * 250,
        behavior: "smooth"
    });

    setTimeout(function() {
        productListEl.style.scrollSnapType = "x mandatory";
    }, 400);
}

if (prevCatalogBtn && nextCatalogBtn) {
    prevCatalogBtn.addEventListener("click", function() {
        scrollCatalog(-1);
    });

    nextCatalogBtn.addEventListener("click", function() {
        scrollCatalog(1);
    });
}

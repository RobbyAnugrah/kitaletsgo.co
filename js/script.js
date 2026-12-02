// ========================================
// 1. FILTER KATEGORI & PENCARIAN PRODUK
// ========================================
const categoryButtons = document.querySelectorAll(".category-btn");
const productButtons = document.querySelectorAll(".product-list .product-button");
const catalogCards = document.querySelectorAll(".product-card");

const searchProduct = document.getElementById("searchProduct");
const emptySearchMessage = document.getElementById("emptySearchMessage");

let selectedCategory = "semua";

function filterProducts() {
    const keyword = searchProduct.value.toLowerCase().trim();
    let visibleProducts = 0;

    catalogCards.forEach(function(card) {
        const productName = card.textContent.toLowerCase();
        const productCategory = card.dataset.category;

        const matchesCategory =
            selectedCategory === "semua" ||
            productCategory === selectedCategory;

        const matchesSearch = productName.includes(keyword);

        if (matchesCategory && matchesSearch) {
            card.style.display = "";
            visibleProducts++;
        } else {
            card.style.display = "none";
        }
    });

    if (visibleProducts === 0) {
        emptySearchMessage.style.display = "block";
    } else {
        emptySearchMessage.style.display = "none";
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

searchProduct.addEventListener("input", function() {
    filterProducts();
});

filterProducts();


// ========================================
// 2. MODAL DETAIL PRODUK & HITUNG SEWA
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
const modalMessage = document.getElementById("modalMessage");

let selectedPrice = 0;
let selectedStock = 0;

// Helper untuk format tanggal lokal menjadi YYYY-MM-DD
function formatDateLocal(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
}

// Kunci tanggal mulai agar tidak bisa pilih tanggal kemarin
function setMinRentalDates() {
    const today = new Date();
    const todayStr = formatDateLocal(today);
    rentalStart.min = todayStr;

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    rentalEnd.min = formatDateLocal(tomorrow);
}

// Saat tanggal mulai berubah, kunci minimal tanggal selesai = H+1 dari tanggal mulai
rentalStart.addEventListener("change", function() {
    if (rentalStart.value) {
        const startDate = new Date(rentalStart.value + "T00:00:00");
        const minEndDate = new Date(startDate);
        minEndDate.setDate(minEndDate.getDate() + 1);

        const minEndStr = formatDateLocal(minEndDate);
        rentalEnd.min = minEndStr;

        // Jika tanggal selesai yang sudah dipilih lebih kecil dari minEndStr, reset otomatis
        if (rentalEnd.value && rentalEnd.value < minEndStr) {
            rentalEnd.value = "";
            modalMessage.textContent = "Tanggal selesai disesuaikan (minimal 1 hari setelah tanggal mulai).";
        }
    }
    calculateRentalTotal();
});

const modalLabel = document.getElementById("modalLabel");
const modalPricelistImg = document.getElementById("modalPricelistImg");
const modalRentalFields = document.getElementById("modalRentalFields");

productButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        modalName.textContent = button.dataset.name;
        modalDescription.textContent = button.dataset.description;

        // Cek apakah tombol yang diklik adalah brosur pricelist
        if (button.dataset.type === "pricelist") {
            modalLabel.textContent = "BROSUR DAFTAR HARGA";
            modalPricelistImg.src = button.dataset.image;
            modalPricelistImg.style.display = "block";
            modalRentalFields.style.display = "none";
        } else {
            modalLabel.textContent = "DETAIL PRODUK";
            modalPricelistImg.style.display = "none";
            modalRentalFields.style.display = "block";

            selectedPrice = Number(button.dataset.price);
            selectedStock = Number(button.dataset.stock);
            modalStock.textContent = "Stok tersedia: " + selectedStock + " unit";

            modalPrice.textContent =
                "Rp" + selectedPrice.toLocaleString("id-ID") + " / hari";

            setMinRentalDates();

            rentalStart.value = "";
            rentalEnd.value = "";
            rentalQuantity.value = 1;
            rentalQuantity.max = selectedStock;
            rentalTotal.textContent = "Rp0";
            modalMessage.textContent = "";
        }

        productModal.style.display = "flex";
    });
});

closeModal.addEventListener("click", function() {
    productModal.style.display = "none";
});

productModal.addEventListener("click", function(event) {
    if (event.target === productModal) {
        productModal.style.display = "none";
    }
});

function calculateRentalTotal() {
    modalMessage.textContent = "";

    const quantity = Math.max(1, Number(rentalQuantity.value) || 1);

    if (quantity > selectedStock) {
        modalMessage.textContent =
            "Stok hanya tersedia " + selectedStock + " unit.";
        rentalTotal.textContent = "Rp0";
        return;
    }

    if (!rentalStart.value || !rentalEnd.value) {
        rentalTotal.textContent = "Rp0";
        return;
    }

    const start = new Date(rentalStart.value + "T00:00:00");
    const end = new Date(rentalEnd.value + "T00:00:00");

    const difference = Math.round(
        (end - start) / (1000 * 60 * 60 * 24)
    );

    if (difference <= 0) {
        rentalTotal.textContent = "Rp0";
        modalMessage.textContent = "Tanggal selesai harus minimal 1 hari setelah tanggal mulai.";
        return;
    }

    const total = difference * selectedPrice * quantity;
    rentalTotal.textContent = "Rp" + total.toLocaleString("id-ID");
}

rentalStart.addEventListener("input", calculateRentalTotal);
rentalEnd.addEventListener("input", calculateRentalTotal);
rentalEnd.addEventListener("change", calculateRentalTotal);
rentalQuantity.addEventListener("input", calculateRentalTotal);
rentalQuantity.addEventListener("change", calculateRentalTotal);


// ========================================
// 3. DATA PESANAN & VALIDASI STOK
// ========================================
let cart = [];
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
    const startDateA = new Date(startA + "T00:00:00");
    const endDateA = new Date(endA + "T00:00:00");
    const startDateB = new Date(startB + "T00:00:00");
    const endDateB = new Date(endB + "T00:00:00");

    return startDateA <= endDateB && endDateA >= startDateB;
}

function validateOrderStock(order) {
    const temporaryReservations = JSON.parse(
        localStorage.getItem("kitaletsgoReservations") || "[]"
    );

    for (const item of order.items) {
        const allProductButtons = document.querySelectorAll(".product-button");
        let totalStock = null;

        allProductButtons.forEach(function(button) {
            if (button.dataset.name === item.name) {
                totalStock = Number(button.dataset.stock);
            }
        });

        if (totalStock === null || !Number.isFinite(totalStock)) {
            return "Stok untuk " + item.name +
                " tidak ditemukan. Periksa data produk.";
        }

        const reserved = temporaryReservations
            .filter(function(reservation) {
                return (
                    reservation.name === item.name &&
                    datesOverlap(
                        item.start,
                        item.end,
                        reservation.start,
                        reservation.end
                    )
                );
            })
            .reduce(function(sum, reservation) {
                return sum + Number(reservation.quantity);
            }, 0);

        if (reserved + Number(item.quantity) > totalStock) {
            const available = Math.max(0, totalStock - reserved);
            return "Stok " + item.name +
                " tidak mencukupi untuk tanggal " +
                item.start + " sampai " + item.end +
                ". Stok tersedia pada periode tersebut: " +
                available + " unit.";
        }

        temporaryReservations.push({
            name: item.name,
            start: item.start,
            end: item.end,
            quantity: Number(item.quantity)
        });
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

        // Tampilkan Nomor WhatsApp yang bisa langsung diklik
        contactInfo.innerHTML =
            "<strong>WhatsApp:</strong> <a href='" +
            formatWhatsAppLink(order.nomor) +
            "' target='_blank' class='wa-customer-link'>" +
            (order.nomor || "-") + " (Hubungi)</a>";

        addressInfo.innerHTML =
            "<strong>Alamat:</strong> " + (order.alamat || "-");

        items.innerHTML =
            "<strong>Alat Disewa:</strong> " +
            order.items.map(function(item) {
                return item.name + " (" + item.quantity + " unit, " +
                    item.start + " s/d " + item.end + ")";
            }).join("; ");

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

        // Badge warna sesuai status pesanan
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

        items.textContent = order.items.map(function(item) {
            return item.name + " — " +
                item.quantity + " unit, " +
                item.start + " s/d " + item.end;
        }).join("; ");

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

// ========================================
// 5. KERANJANG SEWA & CHECKOUT WHATSAPP
// ========================================
const addToCartButton = document.getElementById("addToCart");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

addToCartButton.addEventListener("click", function() {
    if (!rentalStart.value || !rentalEnd.value) {
        modalMessage.textContent = "Pilih tanggal mulai dan selesai sewa.";
        return;
    }

    const start = new Date(rentalStart.value + "T00:00:00");
    const end = new Date(rentalEnd.value + "T00:00:00");

    const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
    const quantity = Number(rentalQuantity.value);

    if (days <= 0 || quantity < 1) {
        modalMessage.textContent = "Periksa kembali tanggal dan jumlah barang.";
        return;
    }

    if (quantity > selectedStock) {
        modalMessage.textContent =
            "Stok hanya tersedia " + selectedStock + " unit.";
        return;
    }

    cart.push({
        name: modalName.textContent,
        price: selectedPrice,
        start: rentalStart.value,
        end: rentalEnd.value,
        days: days,
        quantity: quantity,
        subtotal: days * selectedPrice * quantity
    });

    renderCart();
    productModal.style.display = "none";
    openCartDrawer();
});

function renderCart() {
    let total = 0;
    cartItems.innerHTML = "";

    const cartCount = document.getElementById("cartCount");
    cartCount.textContent = cart.reduce(function(sum, item) {
        return sum + Number(item.quantity);
    }, 0);

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Keranjang kamu masih kosong.</p>";
        cartTotal.textContent = "Rp0";
        return;
    }

    cart.forEach(function(item, index) {
        total += item.subtotal;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        const details = document.createElement("div");
        const name = document.createElement("h3");
        const description = document.createElement("p");

        name.textContent = item.name;
        description.textContent =
            item.quantity + " unit × " + item.days +
            " hari (" + item.start + " sampai " + item.end + ")";

        details.appendChild(name);
        details.appendChild(description);

        const price = document.createElement("strong");
        price.textContent = "Rp" + item.subtotal.toLocaleString("id-ID");

        const removeButton = document.createElement("button");
        removeButton.className = "remove-cart";
        removeButton.textContent = "Hapus";

        removeButton.addEventListener("click", function() {
            cart.splice(index, 1);
            renderCart();
        });

        cartItem.appendChild(details);
        cartItem.appendChild(price);
        cartItem.appendChild(removeButton);

        cartItems.appendChild(cartItem);
    });

    cartTotal.textContent = "Rp" + total.toLocaleString("id-ID");
}

const checkoutForm = document.getElementById("checkoutForm");

checkoutForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Keranjang kamu masih kosong!");
        return;
    }

    const nama = document.getElementById("namaPelanggan").value.trim();
    const nomor = document.getElementById("nomorTelepon").value.trim();
    const alamat = document.getElementById("alamatPelanggan").value.trim();

    const total = cart.reduce(function(sum, item) {
        return sum + item.subtotal;
    }, 0);

    let daftarBarang = "";

    cart.forEach(function(item, index) {
        daftarBarang +=
            "\n" + (index + 1) + ". " + item.name +
            "\n   Jumlah: " + item.quantity + " unit" +
            "\n   Durasi: " + item.days + " hari" +
            "\n   Tanggal: " + item.start + " sampai " + item.end +
            "\n   Subtotal: Rp" + item.subtotal.toLocaleString("id-ID") +
            "\n";
    });

    const pesan =
        "*PESANAN RENTAL KITALETSGO.CO*\n\n" +
        "*Data Penyewa*\n" +
        "Nama: " + nama + "\n" +
        "WhatsApp: " + nomor + "\n" +
        "Alamat: " + alamat + "\n\n" +
        "*Detail Pesanan*\n" +
        daftarBarang + "\n" +
        "*Total Pembayaran: Rp" + total.toLocaleString("id-ID") + "*\n\n" +
        "Halo admin Kitaletsgo.co, saya ingin memesan perlengkapan outdoor tersebut. Mohon konfirmasi ketersediaan barang dan cara pembayarannya. Terima kasih.";

    const nomorAdmin = "6287722863535";
    const urlWhatsApp =
        "https://wa.me/" + nomorAdmin +
        "?text=" + encodeURIComponent(pesan);

    const order = {
        id: "ORD-" + Date.now(),
        nama: nama,
        nomor: nomor,
        alamat: alamat,
        items: cart.map(function(item) {
            return { ...item };
        }),
        total: total,
        status: "Menunggu Konfirmasi Admin"
    };

    // Simpan ke daftar pesanan & perbarui tampilan Admin
    pendingOrders.push(order);
    savePendingOrders();
    renderAdminOrders();
    renderOrderHistory();

    // 1. Kosongkan keranjang & perbarui counter 🛒 ke 0
    cart = [];
    renderCart();

    // 2. Bersihkan form checkout
    checkoutForm.reset();

    // 3. Tampilkan notifikasi sukses yang jelas
    const orderStatus = document.getElementById("orderStatus");
    orderStatus.className = "order-success-box";
    orderStatus.innerHTML =
        "<strong>✅ Pesanan Berhasil Dibuat!</strong>" +
        "<p>No. Pesanan: <strong>" + order.id + "</strong></p>" +
        "<p>Status: <span>" + order.status + "</span></p>" +
        "<p>Silakan lanjutkan konfirmasi di tab WhatsApp yang baru terbuka.</p>";

    window.open(urlWhatsApp, "_blank");
});


// ========================================
// 6. KONTROL TAMPILAN DRAWER & PANEL ADMIN
// ========================================
const storefrontView = document.getElementById("storefrontView");
const adminView = document.getElementById("adminView");
const cartDrawerOverlay = document.getElementById("cartDrawerOverlay");

const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const openAdminBtn = document.getElementById("openAdminBtn");
const backToStoreBtn = document.getElementById("backToStoreBtn");

function openCartDrawer() {
    cartDrawerOverlay.classList.add("active");
}

function closeCartDrawer() {
    cartDrawerOverlay.classList.remove("active");
}

openCartBtn.addEventListener("click", openCartDrawer);
closeCartBtn.addEventListener("click", closeCartDrawer);

cartDrawerOverlay.addEventListener("click", function(e) {
    if (e.target === cartDrawerOverlay) {
        closeCartDrawer();
    }
});

openAdminBtn.addEventListener("click", function(e) {
    e.preventDefault();
    const pin = prompt("Masukkan PIN Admin (Default: 1234):");
    if (pin === "1234") {
        storefrontView.style.display = "none";
        adminView.style.display = "block";
        renderAdminOrders();
        renderOrderHistory();
        window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (pin !== null) {
        alert("PIN salah!");
    }
});

function showStorefront() {
    adminView.style.display = "none";
    storefrontView.style.display = "block";
}

backToStoreBtn.addEventListener("click", showStorefront);
document.querySelectorAll(".nav-store-link, #navHomeLogo").forEach(function(link) {
    link.addEventListener("click", showStorefront);
});

const adminTabBtns = document.querySelectorAll(".admin-tab-btn");
const adminTabContents = document.querySelectorAll(".admin-tab-content");

adminTabBtns.forEach(function(btn) {
    btn.addEventListener("click", function() {
        adminTabBtns.forEach(function(b) {
            b.classList.remove("active");
        });
        adminTabContents.forEach(function(c) {
            c.style.display = "none";
        });

        btn.classList.add("active");
        document.getElementById(btn.dataset.tab).style.display = "block";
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

    // Matikan sementara scroll-snap agar scrollBy tidak tertahan
    productListEl.style.scrollSnapType = "none";

    productListEl.scrollBy({
        left: direction * 250,
        behavior: "smooth"
    });

    // Aktifkan kembali scroll-snap setelah animasi geser selesai
    setTimeout(function() {
        productListEl.style.scrollSnapType = "x mandatory";
    }, 400);
}

if (prevCatalogBtn && nextCatalogBtn) {
    prevCatalogBtn.addEventListener("click", function() {
        scrollCatalog(-1); // Geser ke kiri
    });

    nextCatalogBtn.addEventListener("click", function() {
        scrollCatalog(1);  // Geser ke kanan
    });
}
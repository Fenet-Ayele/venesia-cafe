
// ========================================
// 1. MOBILE NAVIGATION
// ========================================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
    });
});


// ========================================
// 2. AUTOMATIC FOOTER YEAR
// ========================================

document.getElementById("year").textContent =
    new Date().getFullYear();


// ========================================
// 3. MENU CATEGORY FILTER
// ========================================

const filterButtons = document.querySelectorAll(".filter-btn");
const menuCards = document.querySelectorAll(".menu-card");

filterButtons.forEach(button => {
    button.addEventListener("click", () => {

        const selectedCategory = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        menuCards.forEach(card => {

            const cardCategory = card.dataset.category;

            if (
                selectedCategory === "all" ||
                cardCategory === selectedCategory
            ) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }

        });
    });
});


// ========================================
// 4. MENU IMAGE FALLBACK
// ========================================

document.querySelectorAll(".menu-card img").forEach(img => {
    img.addEventListener("error", () => {
        img.closest(".menu-card").classList.add("image-unavailable");
    });
});


// ========================================
// 5. SHOPPING CART ELEMENTS
// ========================================

// Load saved cart when the page starts
function loadCart() {

    try {
        const savedCart = localStorage.getItem("venesiaCart");

        if (!savedCart) {
            return [];
        }

        const parsedCart = JSON.parse(savedCart);

        // Check that the saved data has the expected structure
        if (!Array.isArray(parsedCart)) {
            return [];
        }

        return parsedCart.filter(item =>
            typeof item.name === "string" &&
            typeof item.price === "number" &&
            typeof item.quantity === "number" &&
            item.price >= 0 &&
            item.quantity > 0
        );

    } catch (error) {

        console.error("Could not load the saved cart:", error);
        return [];

    }
}


// Save cart to browser storage
function saveCart() {

    try {
        localStorage.setItem("venesiaCart", JSON.stringify(cart));
    } catch (error) {
        console.error("Could not save the cart:", error);
    }

}


// Restore cart from localStorage
let cart = loadCart();


const openCartButton = document.getElementById("openCart");
const closeCartButton = document.getElementById("closeCart");

const cartOverlay = document.getElementById("cartOverlay");
const cartItemsContainer = document.getElementById("cartItems");

const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

const checkoutButton = document.getElementById("checkoutBtn");


// ========================================
// 6. OPEN AND CLOSE CART
// ========================================

openCartButton.addEventListener("click", () => {
    cartOverlay.classList.add("show");
});

closeCartButton.addEventListener("click", () => {
    cartOverlay.classList.remove("show");
});

cartOverlay.addEventListener("click", event => {

    if (event.target === cartOverlay) {
        cartOverlay.classList.remove("show");
    }

});


// ========================================
// 7. ADD ITEMS TO CART
// ========================================

document.querySelectorAll(".add-to-cart").forEach(button => {

    button.addEventListener("click", () => {

        const menuCard = button.closest(".menu-card");

        const itemName =
            menuCard.querySelector("h3").textContent;

        const priceText =
            menuCard.querySelector(".price").textContent;

        const itemPrice = Number(
            priceText.replace("ETB", "").trim()
        );

        const existingItem = cart.find(item => {
            return item.name === itemName;
        });

        if (existingItem) {

            existingItem.quantity++;

        } else {

            cart.push({
                name: itemName,
                price: itemPrice,
                quantity: 1
            });

        }

        updateCart();

        const originalText = button.textContent;

        button.textContent = "Added!";

        setTimeout(() => {
            button.textContent = originalText;
        }, 800);

    });

});


// ========================================
// 8. UPDATE CART DISPLAY
// ========================================

function updateCart() {

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-cart";
        emptyMessage.textContent = "Your cart is empty.";

        cartItemsContainer.appendChild(emptyMessage);

    }

    cart.forEach((item, index) => {

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        // Item information
        const itemDetails = document.createElement("div");

        const itemName = document.createElement("h4");
        itemName.textContent = item.name;

        const itemPrice = document.createElement("p");
        itemPrice.textContent =
            `${item.price * item.quantity} ETB`;

        itemDetails.append(itemName, itemPrice);

        // Quantity controls
        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const controlGroup = document.createElement("div");

        // Decrease quantity
        const decreaseButton = document.createElement("button");

        decreaseButton.textContent = "−";
        decreaseButton.setAttribute(
            "aria-label",
            `Decrease ${item.name}`
        );

        decreaseButton.addEventListener("click", () => {
            changeQuantity(index, -1);
        });

        // Quantity number
        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        // Increase quantity
        const increaseButton = document.createElement("button");

        increaseButton.textContent = "+";
        increaseButton.setAttribute(
            "aria-label",
            `Increase ${item.name}`
        );

        increaseButton.addEventListener("click", () => {
            changeQuantity(index, 1);
        });

        controlGroup.append(
            decreaseButton,
            quantity,
            increaseButton
        );

        // Remove item
        const removeButton = document.createElement("button");

        removeButton.className = "remove-item";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            removeItem(index);
        });

        controls.append(controlGroup, removeButton);

        cartItem.append(itemDetails, controls);

        cartItemsContainer.appendChild(cartItem);

    });


    // Calculate total quantity
    const totalQuantity = cart.reduce((total, item) => {
        return total + item.quantity;
    }, 0);

    // Calculate total price
    const totalPrice = cart.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);

    // Update the cart display
    cartCount.textContent = totalQuantity;
    cartTotal.textContent = `${totalPrice} ETB`;

    // Save the latest cart after every update
    saveCart();

}


// ========================================
// 9. CHANGE ITEM QUANTITY
// ========================================

function changeQuantity(index, amount) {

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();

}


// ========================================
// 10. REMOVE ITEM FROM CART
// ========================================

function removeItem(index) {

    cart.splice(index, 1);

    updateCart();

}


// ========================================
// 11. ORDER SUCCESS POPUP
// ========================================

const successOverlay =
    document.getElementById("successOverlay");

const successTotal =
    document.getElementById("successTotal");

const successClose =
    document.getElementById("successClose");


checkoutButton.addEventListener("click", () => {

    if (cart.length === 0) {

        alert("Your cart is empty. Please add some coffee first.");

        return;

    }

    // Calculate final order total
    const orderTotal = cart.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);

    // Display total in confirmation popup
    successTotal.textContent = `${orderTotal} ETB`;

    // Close cart and show confirmation
    cartOverlay.classList.remove("show");
    successOverlay.classList.add("show");

    // Clear cart and remove saved cart data
    cart = [];
    updateCart();

});


 // ========================================
// 12. CLOSE SUCCESS POPUP
// ========================================

successClose.addEventListener("click", () => {
    successOverlay.classList.remove("show");
});

successOverlay.addEventListener("click", event => {

    if (event.target === successOverlay) {
        successOverlay.classList.remove("show");
    }

});


// ========================================
// 13. INITIALIZE CART ON PAGE LOAD
// ========================================

// Display previously saved items immediately
updateCart();


// ========================================
// END OF VENESIA CAFÉ JAVASCRIPT
// ========================================

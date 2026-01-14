// Main JavaScript File for Sri Lankan Food Express
// Contains all functionality for the website

// DOM Elements
const hamburger = document.getElementById('hamburger');
const navbar = document.getElementById('navbar');
const cartIcon = document.getElementById('cart-icon');
const cartCount = document.querySelector('.cart-count');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notification-text');
const musicToggle = document.getElementById("music-toggle");
const backgroundMusic = document.getElementById("background-music");


// Food Data - Traditional Sri Lankan dishes
// Food Data - Fetched from server
let foodItems = [];

// Cart State - Load from localStorage or initialize empty
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    initHamburgerMenu();
    updateCartCount();
    initTheme();       // Initialize Dark Mode
    initScrollAnimation(); // Initialize Scroll Animations
    loadReviews();         // Fetch External Reviews

    try {
        // Fetch Food Data from Backend API
        const response = await fetch('http://localhost:8000/api/products');
        foodItems = await response.json();
    } catch (error) {
        console.error('Error loading food data:', error);
        showNotification('Failed to load menu items', 5000);
    }

    // Check which page we're on and initialize accordingly
    const path = window.location.pathname;
    const page = path.split("/").pop();

    switch (page) {
        case 'index.html':
        case '':
            initHomePage();
            break;
        case 'menu.html':
            initMenuPage();
            break;
        case 'order.html':
            initOrderPage();
            break;
        case 'about.html':
            initAboutPage();
            break;
        case 'admin.html':
            initAdminPage();
            break;
    }
});

// Hamburger Menu Toggle Functionality
function initHamburgerMenu() {
    if (hamburger && navbar) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            navbar.classList.toggle('active');
            hamburger.innerHTML = navbar.classList.contains('active')
                ? '<i class="fas fa-times"></i>'
                : '<i class="fas fa-bars"></i>';
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !navbar.contains(e.target)) {
                navbar.classList.remove('active');
                if (hamburger) {
                    hamburger.innerHTML = '<i class="fas fa-bars"></i>';
                }
            }
        });
    }
}

// Show Notification Toast
function showNotification(message, duration = 3000) {
    if (notification && notificationText) {
        notificationText.textContent = message;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, duration);
    }
}

// Update Cart Count in Header
function updateCartCount() {
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        // Save cart to localStorage
        localStorage.setItem('cart', JSON.stringify(cart));
    }
}

// Create Food Card Element
function createFoodCard(foodItem) {
    const foodCard = document.createElement('article');
    foodCard.className = 'food-card';
    foodCard.dataset.category = foodItem.category;

    foodCard.innerHTML = `
        <img src="${foodItem.image}" alt="${foodItem.name}" class="food-img" onerror="this.src='https://via.placeholder.com/300x200/FF9800/FFFFFF?text=${encodeURIComponent(foodItem.name)}'">
        <div class="food-info">
            <h3 class="food-title">${foodItem.name}</h3>
            <p class="food-desc">${foodItem.description}</p>
            <div class="food-price">LKR ${foodItem.price.toFixed(2)}</div>
            <button class="add-to-cart" data-id="${foodItem.id}">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `;


    // Add event listener to the button
    const addButton = foodCard.querySelector('.add-to-cart');
    addButton.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent modal opening when clicking add to cart
        addToCart(foodItem.id);
    });

    // Add click listener to card to open modal
    foodCard.addEventListener('click', () => openProductModal(foodItem));

    // Initialize 3D Tilt Effect
    initTiltEffect(foodCard);

    return foodCard;
}

// Add to Cart Function
function addToCart(itemId) {
    const foodItem = foodItems.find(item => item.id === itemId);

    if (foodItem) {
        const existingItem = cart.find(item => item.id === itemId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: foodItem.id,
                name: foodItem.name,
                price: foodItem.price,
                image: foodItem.image,
                quantity: 1
            });
        }

        updateCartCount();
        showNotification(`✓ ${foodItem.name} added to cart!`);

        // Add animation to cart icon
        if (cartIcon) {
            cartIcon.classList.add('cart-animation');
            setTimeout(() => {
                cartIcon.classList.remove('cart-animation');
            }, 500);
        }

        // If on order page, update the display
        if (window.location.pathname.includes('order.html')) {
            displayCartItems();
        }
    }
}

// Remove from Cart
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCartCount();

    if (window.location.pathname.includes('order.html')) {
        displayCartItems();
    }

    showNotification("Item removed from cart");
}

// Update Quantity in Cart
function updateQuantity(itemId, change) {
    const item = cart.find(item => item.id === itemId);

    if (item) {
        item.quantity += change;

        if (item.quantity < 1) {
            removeFromCart(itemId);
        } else {
            updateCartCount();

            if (window.location.pathname.includes('order.html')) {
                displayCartItems();
            }
        }
    }
}

// Calculate Cart Total
function calculateTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Home Page Initialization
function initHomePage() {
    const foodGrid = document.querySelector('.food-grid');

    // Display featured foods (first 6 items)
    if (foodGrid) {
        const featuredFoods = foodItems.slice(0, 6);

        featuredFoods.forEach(food => {
            const foodCard = createFoodCard(food);
            foodGrid.appendChild(foodCard);
        });
    }

    // Load Reviews
    loadReviews();

    // Init Review System
    initReviewSystem();
}

// Perform Search (Modified for Menu Page)
async function performSearch(query) {
    const menuGrid = document.getElementById('menu-items');

    if (!menuGrid) return;

    menuGrid.innerHTML = '<div class="loading">Searching...</div>';

    try {
        const response = await fetch(`http://localhost:8000/api/products?search=${encodeURIComponent(query)}`);
        const results = await response.json();

        displayMenuResults(results);

    } catch (error) {
        console.error('Error searching:', error);
        menuGrid.innerHTML = '<p>Error performing search. Please try again.</p>';
    }
}

function displayMenuResults(items) {
    const menuGrid = document.getElementById('menu-items');
    if (!menuGrid) return;

    menuGrid.innerHTML = '';

    if (items.length === 0) {
        menuGrid.innerHTML = '<p class="no-items">No items found matching your search.</p>';
        return;
    }

    items.forEach(food => {
        const foodCard = createFoodCard(food);
        menuGrid.appendChild(foodCard);
    });
}

// Helper to display foods
function displayFoods(items) {
    const foodGrid = document.querySelector('.food-grid');
    if (!foodGrid) return;

    foodGrid.innerHTML = '';

    if (items.length === 0) {
        foodGrid.innerHTML = '<p>No items found.</p>';
        return;
    }

    items.forEach(food => {
        const foodCard = createFoodCard(food);
        foodGrid.appendChild(foodCard);
    });
}

// Menu Page Initialization
function initMenuPage() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const tabButtons = document.querySelectorAll('.tab-btn');

    // Display all food items initially
    displayMenuItems('all');

    // Live Search Functionality
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim();
            if (query) {
                performSearch(query);
                // Deactivate all tabs when searching
                tabButtons.forEach(btn => btn.classList.remove('active'));
            } else {
                // If search is cleared, show all
                displayMenuItems('all');
                const allTab = document.querySelector('[data-category="all"]');
                if (allTab) allTab.classList.add('active');
            }
        });
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            const query = searchInput.value.trim();
            performSearch(query || '');
        });
    }

    // Add event listeners to category tabs
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active tab
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Clear search
            if (searchInput) searchInput.value = '';

            // Filter items by category
            const category = button.dataset.category;
            displayMenuItems(category);
        });
    });
}

// Display Menu Items based on category
function displayMenuItems(category) {
    const menuGrid = document.getElementById('menu-items');

    if (!menuGrid) return;

    // Clear current items
    menuGrid.innerHTML = '';

    // Filter food items by category
    const filteredItems = category === 'all'
        ? foodItems
        : foodItems.filter(item => item.category === category);

    // Display filtered items
    if (filteredItems.length === 0) {
        menuGrid.innerHTML = '<p class="no-items">No items found in this category.</p>';
    } else {
        filteredItems.forEach(food => {
            const foodCard = createFoodCard(food);
            menuGrid.appendChild(foodCard);
        });
    }
}

// Order Page Initialization
function initOrderPage() {
    displayCartItems();
}

// Display Cart Items
function displayCartItems() {
    const cartContainer = document.getElementById('cart-container');
    const emptyCart = document.getElementById('empty-cart');

    if (!cartContainer) return;

    // Clear current cart display
    cartContainer.innerHTML = '';

    if (cart.length === 0) {
        // Show empty cart message
        if (emptyCart) {
            cartContainer.appendChild(emptyCart);
        } else {
            cartContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some delicious Sri Lankan food from our menu!</p>
                    <a href="menu.html" class="btn btn-primary">Browse Menu</a>
                </div>
            `;
        }
    } else {
        // Create cart items list
        const cartItemsDiv = document.createElement('div');
        cartItemsDiv.className = 'cart-items';

        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">LKR ${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn minus" data-id="${item.id}">-</button>
                    <span class="item-quantity">${item.quantity}</span>
                    <button class="quantity-btn plus" data-id="${item.id}">+</button>
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
            `;
            cartItemsDiv.appendChild(cartItem);
        });

        // Create cart summary
        const cartSummary = document.createElement('div');
        cartSummary.className = 'cart-summary';
        cartSummary.innerHTML = `
            <div class="cart-total">
                <span>Total:</span>
                <span>LKR ${calculateTotal().toFixed(2)}</span>
            </div>
            
            <div class="checkout-form-container" id="checkout-form-container" style="display: none; margin-top: 2rem; border-top: 1px solid #eee; padding-top: 2rem;">
                <h3 style="margin-bottom: 1.5rem;">Delivery Details</h3>
                <form id="order-form">
                    <div class="form-group">
                        <label for="cust-name">Full Name</label>
                        <input type="text" id="cust-name" required placeholder="Enter your full name">
                    </div>
                    <div class="form-group">
                        <label for="cust-phone">Phone Number</label>
                        <input type="tel" id="cust-phone" required placeholder="Enter your phone number">
                    </div>
                    <div class="form-group">
                        <label for="cust-address">Delivery Address</label>
                        <textarea id="cust-address" required placeholder="Enter your full delivery address"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin: 1rem 0 0 0;">
                        <i class="fas fa-check-circle"></i> Confirm Order
                    </button>
                    <button type="button" id="cancel-checkout" class="btn btn-secondary" style="width: 100%; margin: 0.5rem 0 0 0; border: 1px solid #ddd; color: var(--text-color);">
                        Back to Cart
                    </button>
                </form>
            </div>

            <button class="btn btn-primary checkout-btn" id="proceed-btn">
                <i class="fas fa-credit-card"></i> Proceed to Checkout
            </button>
        `;

        cartContainer.appendChild(cartItemsDiv);
        cartContainer.appendChild(cartSummary);

        // Add event listeners to cart controls
        cartContainer.querySelectorAll('.minus').forEach(button => {
            button.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.dataset.id || e.target.closest('.minus').dataset.id);
                updateQuantity(itemId, -1);
            });
        });

        cartContainer.querySelectorAll('.plus').forEach(button => {
            button.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.dataset.id || e.target.closest('.plus').dataset.id);
                updateQuantity(itemId, 1);
            });
        });

        cartContainer.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.dataset.id || e.target.closest('.remove-item').dataset.id);
                removeFromCart(itemId);
            });
        });

        // Checkout button event listener
        const proceedBtn = document.getElementById('proceed-btn');
        const checkoutForm = document.getElementById('checkout-form-container');
        const cancelBtn = document.getElementById('cancel-checkout');
        const orderForm = document.getElementById('order-form');

        if (proceedBtn && checkoutForm) {
            proceedBtn.addEventListener('click', () => {
                proceedBtn.style.display = 'none';
                checkoutForm.style.display = 'block';
                checkoutForm.scrollIntoView({ behavior: 'smooth' });
            });
        }

        if (cancelBtn && proceedBtn && checkoutForm) {
            cancelBtn.addEventListener('click', () => {
                proceedBtn.style.display = 'block';
                checkoutForm.style.display = 'none';
            });
        }

        if (orderForm) {
            orderForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const name = document.getElementById('cust-name').value;
                const phone = document.getElementById('cust-phone').value;
                const address = document.getElementById('cust-address').value;

                const orderData = {
                    customer: {
                        name: name,
                        email: "guest@example.com",
                        phone: phone,
                        address: address
                    },
                    items: cart.map(item => ({
                        productId: item.id,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity
                    })),
                    total: calculateTotal()
                };

                try {
                    const response = await fetch('http://localhost:8000/api/orders', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(orderData)
                    });

                    if (response.ok) {
                        const result = await response.json();
                        showNotification(`✓ Order Placed! ID: ${result.orderId}`, 5000);

                        // Clear cart
                        cart = [];
                        localStorage.removeItem('cart');
                        updateCartCount();
                        displayCartItems();
                    } else {
                        showNotification("Failed to place order. Please try again.", 4000);
                    }
                } catch (error) {
                    console.error('Error placing order:', error);
                    showNotification("Network error. Please check your connection.", 4000);
                }
            });
        }
    }
}

// About Page Initialization
function initAboutPage() {
    const contactForm = document.getElementById('contactForm');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Get form data
            const formData = new FormData(contactForm);
            const name = formData.get('name');
            const email = formData.get('email');
            const message = formData.get('message');

            // Send data to backend
            fetch('http://localhost:8000/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, message })
            })
                .then(response => {
                    if (response.ok) {
                        showNotification(`Thank you ${name}! We'll contact you at ${email} soon.`, 5000);
                        contactForm.reset();
                    } else {
                        showNotification('Failed to send message. Please try again.', 4000);
                    }
                })
                .catch(error => {
                    console.error('Error sending message:', error);
                    showNotification('Network error. Please try again later.', 4000);
                });
        });
    }
}

// Smooth Scroll for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();

        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });

            // Close mobile menu if open
            if (navbar && navbar.classList.contains('active')) {
                navbar.classList.remove('active');
                if (hamburger) {
                    hamburger.innerHTML = '<i class="fas fa-bars"></i>';
                }
            }
        }
    });
});

// Initialize cart count on all pages
updateCartCount();

// Background Music Toggle Functionality


if (musicToggle && backgroundMusic) {
    let isPlaying = false;

    musicToggle.addEventListener('click', () => {
        if (backgroundMusic.paused) {
            backgroundMusic.play().catch(e => {
                console.log("Autoplay prevented:", e);
                showNotification("Click to play music");
            });
            musicToggle.innerHTML = '<i class="fas fa-pause"></i> Pause Music';
            isPlaying = true;
        } else {
            backgroundMusic.pause();
            musicToggle.innerHTML = '<i class="fas fa-music"></i> Play Music';
            isPlaying = false;
        }
    });
}

// Dark Mode / Theme Switcher
function initTheme() {
    const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
    const currentTheme = localStorage.getItem('theme');

    if (currentTheme) {
        document.documentElement.setAttribute('data-theme', currentTheme);
        if (currentTheme === 'dark') {
            toggleSwitch.checked = true;
        }
    }

    function switchTheme(e) {
        if (e.target.checked) {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        }
    }

    if (toggleSwitch) {
        toggleSwitch.addEventListener('change', switchTheme, false);
    }
}

// 3D Tilt Effect for Food Cards
function initTiltEffect(card) {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate rotation based on mouse position
        // Center of card is (0,0)
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -10; // Max rotation 10deg
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    });
}

// Scroll Animation Observer
function initScrollAnimation() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show-scroll');
                entry.target.classList.remove('hidden-scroll');
                // Optional: Stop observing once shown
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Target elements to animate
    const elementsToAnimate = document.querySelectorAll('.food-card, .section-title, .hero-content, .about-content, .contact-form');


    elementsToAnimate.forEach(el => {
        el.classList.add('hidden-scroll'); // Add initial hidden state
        observer.observe(el);
    });
}

// Load Customer Reviews
async function loadReviews() {
    const reviewsContainer = document.getElementById('reviews-container');
    if (!reviewsContainer) return;

    try {
        const response = await fetch('http://localhost:8000/api/reviews');
        const reviews = await response.json();

        reviewsContainer.innerHTML = '';

        if (reviews.length === 0) {
            reviewsContainer.innerHTML = '<p>No reviews yet. Be the first!</p>';
            return;
        }

        reviews.forEach(review => {
            const reviewCard = document.createElement('div');
            reviewCard.className = 'review-card';

            // Generate stars based on rating
            let stars = '';
            for (let i = 0; i < 5; i++) {
                stars += `<i class="fa${i < review.rating ? 's' : 'r'} fa-star"></i>`;
            }

            reviewCard.innerHTML = `
                <img src="${review.image}" alt="${review.name}" class="review-img" onerror="this.src='images/user.png'">
                <div class="review-stars">${stars}</div>
                <h3 class="review-name">${review.name}</h3>
                <p class="review-text">"${review.text}"</p>
                <small class="review-date">${new Date(review.date).toLocaleDateString()}</small>
            `;
            reviewsContainer.appendChild(reviewCard);
        });

        initScrollAnimation();
        document.querySelectorAll('.review-card').forEach(card => initTiltEffect(card));

    } catch (error) {
        console.error('Error loading reviews:', error);
        reviewsContainer.innerHTML = '<p>Failed to load reviews.</p>';
    }
}

// Admin Dashboard Initialization
async function initAdminPage() {
    const ordersList = document.getElementById('orders-list');
    const messagesList = document.getElementById('messages-list');

    if (!ordersList || !messagesList) return;

    // Helper: Update Order Status
    window.updateOrderStatus = async (id, status) => {
        if (!confirm(`Mark order as ${status}?`)) return;
        try {
            const res = await fetch(`http://localhost:8000/api/orders/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) initAdminPage();
        } catch (err) { alert('Failed to update status'); }
    };

    // Helper: Delete Order
    window.deleteOrder = async (id) => {
        if (!confirm('Are you sure you want to delete this order?')) return;
        try {
            const res = await fetch(`http://localhost:8000/api/orders/${id}`, { method: 'DELETE' });
            if (res.ok) initAdminPage();
        } catch (err) { alert('Failed to delete order'); }
    };

    // Helper: Delete Message
    window.deleteMessage = async (id) => {
        if (!confirm('Are you sure you want to delete this message?')) return;
        try {
            const res = await fetch(`http://localhost:8000/api/messages/${id}`, { method: 'DELETE' });
            if (res.ok) initAdminPage();
        } catch (err) { alert('Failed to delete message'); }
    };

    // Fetch Orders
    try {
        const res = await fetch('http://localhost:8000/api/orders');
        const orders = await res.json();
        document.getElementById('order-count').textContent = `${orders.length} Orders`;

        ordersList.innerHTML = orders.length === 0 ? '<p>No orders found.</p>' : orders.map(order => `
            <div class="data-item">
                <div class="data-header">
                    <span>#${order._id.slice(-6)}</span>
                    <span class="status-badge" style="background: ${order.status === 'Completed' ? '#4CAF50' : '#FFC107'}">${order.status}</span>
                </div>
                <div class="data-content">
                    <p><strong>Customer:</strong> ${order.customer.name} (${order.customer.phone})</p>
                    <p><strong>Address:</strong> ${order.customer.address}</p>
                    <p><strong>Items:</strong> ${order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
                    <p><strong>Total:</strong> LKR ${order.total.toFixed(2)}</p>
                    <div class="admin-actions" style="margin-top: 10px; display: flex; gap: 10px;">
                        ${order.status === 'Pending' ? `<button onclick="updateOrderStatus('${order._id}', 'Completed')" class="btn btn-primary" style="padding: 5px 10px; font-size: 0.8rem;">Mark Complete</button>` : ''}
                        <button onclick="deleteOrder('${order._id}')" class="btn btn-secondary" style="padding: 5px 10px; font-size: 0.8rem; border-color: #ff4444; color: #ff4444;">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (err) { ordersList.innerHTML = '<p class="error">Failed to load orders.</p>'; }

    // Fetch Messages
    try {
        const res = await fetch('http://localhost:8000/api/messages');
        const messages = await res.json();
        document.getElementById('message-count').textContent = `${messages.length} Messages`;

        messagesList.innerHTML = messages.length === 0 ? '<p>No messages found.</p>' : messages.map(msg => `
            <div class="data-item">
                <div class="data-header">
                    <span>${msg.name}</span>
                    <button onclick="deleteMessage('${msg._id}')" style="background:none; border:none; color:#ff4444; cursor:pointer;"><i class="fas fa-trash"></i></button>
                </div>
                <div class="data-content">
                    <p><strong>Email:</strong> ${msg.email}</p>
                    <p>${msg.message}</p>
                </div>
            </div>
        `).join('');
    } catch (err) { messagesList.innerHTML = '<p class="error">Failed to load messages.</p>'; }
}

// Open Product Modal
function openProductModal(food) {
    const modal = document.getElementById('product-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalPrice = document.getElementById('modal-price');
    const modalAddBtn = document.getElementById('modal-add-btn');
    const closeModal = document.querySelector('.close-modal');

    if (modal) {
        modal.style.display = 'block';
        modalImg.src = food.image;
        modalTitle.textContent = food.name;
        modalDesc.textContent = food.description;
        modalPrice.textContent = `LKR ${food.price.toFixed(2)}`;

        // Remove old event listeners
        const newBtn = modalAddBtn.cloneNode(true);
        modalAddBtn.parentNode.replaceChild(newBtn, modalAddBtn);

        newBtn.addEventListener('click', () => {
            addToCart(food.id);
            modal.style.display = 'none';
        });

        closeModal.onclick = () => {
            modal.style.display = 'none';
        }

        window.onclick = (event) => {
            if (event.target == modal) {
                modal.style.display = 'none';
            }
        }
    }
}
// Review System Initialization
function initReviewSystem() {
    const openBtn = document.getElementById('open-review-modal');
    const modal = document.getElementById('review-modal');
    const closeBtn = document.querySelector('.close-review-modal');
    const form = document.getElementById('review-form');

    if (!openBtn || !modal || !form) return;

    openBtn.onclick = () => modal.style.display = 'block';
    if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';

    form.onsubmit = async (e) => {
        e.preventDefault();
        const reviewData = {
            name: document.getElementById('rev-name').value,
            rating: parseInt(document.getElementById('rev-rating').value),
            text: document.getElementById('rev-text').value,
            image: `https://white-heavy-mandrill-579.mypinata.cloud/ipfs/bafkreic75k5qiwcl7cve6o4s6p7msn4r5xpxz74b6zrvv67a7p6x7r7rry` // Professional placeholder
        };

        try {
            const response = await fetch('http://localhost:8000/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reviewData)
            });

            if (response.ok) {
                showNotification("✓ Thank you for your review!", 4000);
                modal.style.display = 'none';
                form.reset();
                loadReviews(); // Refresh reviews
            } else {
                showNotification("Failed to submit review.", 4000);
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            showNotification("Network error. Please try again.", 4000);
        }
    };
}

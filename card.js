// Cart JavaScript File - Dedicated cart functionality for Sri Lankan Food Express
// This file can be included on pages that need cart functionality

// Cart State Management
class CartManager {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.init();
    }

    // Initialize cart manager
    init() {
        this.updateCartCount();
        this.setupEventListeners();
    }

    // Update cart count in header
    updateCartCount() {
        const cartCountElements = document.querySelectorAll('.cart-count');
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        
        cartCountElements.forEach(element => {
            element.textContent = totalItems;
        });
        
        // Save to localStorage
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    // Add item to cart
    addItem(itemId, itemName, itemPrice, itemImage, quantity = 1) {
        const existingItem = this.cart.find(item => item.id === itemId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                id: itemId,
                name: itemName,
                price: itemPrice,
                image: itemImage,
                quantity: quantity
            });
        }
        
        this.updateCartCount();
        this.showNotification(`${itemName} added to cart!`);
        this.animateCartIcon();
        
        return this.cart;
    }

    // Remove item from cart
    removeItem(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.updateCartCount();
        this.showNotification("Item removed from cart");
        
        return this.cart;
    }

    // Update item quantity
    updateQuantity(itemId, change) {
        const item = this.cart.find(item => item.id === itemId);
        
        if (item) {
            item.quantity += change;
            
            if (item.quantity < 1) {
                this.removeItem(itemId);
            } else {
                this.updateCartCount();
            }
        }
        
        return this.cart;
    }

    // Get cart total
    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Get cart items
    getItems() {
        return this.cart;
    }

    // Clear cart
    clearCart() {
        this.cart = [];
        this.updateCartCount();
        this.showNotification("Cart cleared");
        
        return this.cart;
    }

    // Get item count
    getItemCount() {
        return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    // Check if cart is empty
    isEmpty() {
        return this.cart.length === 0;
    }

    // Show notification
    showNotification(message, duration = 3000) {
        // Check if notification element exists
        let notification = document.getElementById('notification');
        let notificationText = document.getElementById('notification-text');
        
        if (!notification) {
            // Create notification element if it doesn't exist
            notification = document.createElement('div');
            notification.id = 'notification';
            notification.className = 'notification';
            
            notificationText = document.createElement('span');
            notificationText.id = 'notification-text';
            
            notification.appendChild(notificationText);
            document.body.appendChild(notification);
        }
        
        notificationText.textContent = message;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, duration);
    }

    // Animate cart icon
    animateCartIcon() {
        const cartIcon = document.getElementById('cart-icon');
        if (cartIcon) {
            cartIcon.classList.add('cart-animation');
            setTimeout(() => {
                cartIcon.classList.remove('cart-animation');
            }, 500);
        }
    }

    // Setup event listeners for cart buttons
    setupEventListeners() {
        // Event delegation for add to cart buttons
        document.addEventListener('click', (e) => {
            // Add to cart buttons
            if (e.target.classList.contains('add-to-cart') || 
                e.target.closest('.add-to-cart')) {
                e.preventDefault();
                
                const button = e.target.classList.contains('add-to-cart') 
                    ? e.target 
                    : e.target.closest('.add-to-cart');
                
                const itemId = parseInt(button.dataset.id);
                const foodCard = button.closest('.food-card');
                
                if (foodCard) {
                    const itemName = foodCard.querySelector('.food-title').textContent;
                    const itemPrice = parseFloat(foodCard.querySelector('.food-price').textContent.replace('LKR ', ''));
                    const itemImage = foodCard.querySelector('.food-img').src;
                    
                    this.addItem(itemId, itemName, itemPrice, itemImage);
                }
            }
            
            // Cart page controls (if on cart page)
            if (e.target.classList.contains('quantity-btn') || 
                e.target.closest('.quantity-btn')) {
                const button = e.target.classList.contains('quantity-btn') 
                    ? e.target 
                    : e.target.closest('.quantity-btn');
                
                const itemId = parseInt(button.dataset.id);
                const isPlus = button.classList.contains('plus');
                
                this.updateQuantity(itemId, isPlus ? 1 : -1);
                
                // Update cart display if on order page
                if (window.location.pathname.includes('order.html')) {
                    this.displayCartItems();
                }
            }
            
            // Remove item buttons
            if (e.target.classList.contains('remove-item') || 
                e.target.closest('.remove-item')) {
                const button = e.target.classList.contains('remove-item') 
                    ? e.target 
                    : e.target.closest('.remove-item');
                
                const itemId = parseInt(button.dataset.id);
                this.removeItem(itemId);
                
                // Update cart display if on order page
                if (window.location.pathname.includes('order.html')) {
                    this.displayCartItems();
                }
            }
            
            // Clear cart button
            if (e.target.id === 'clear-cart' || 
                e.target.closest('#clear-cart')) {
                if (confirm("Are you sure you want to clear your cart?")) {
                    this.clearCart();
                    
                    // Update cart display if on order page
                    if (window.location.pathname.includes('order.html')) {
                        this.displayCartItems();
                    }
                }
            }
        });
    }

    // Display cart items on order page
    displayCartItems() {
        const cartContainer = document.getElementById('cart-container');
        if (!cartContainer) return;
        
        if (this.isEmpty()) {
            cartContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some delicious Sri Lankan food from our menu!</p>
                    <a href="menu.html" class="btn btn-primary">Browse Menu</a>
                </div>
            `;
        } else {
            let cartHTML = '<div class="cart-items">';
            
            this.cart.forEach(item => {
                cartHTML += `
                    <div class="cart-item" data-id="${item.id}">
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
                    </div>
                `;
            });
            
            cartHTML += `</div>
                <div class="cart-summary">
                    <div class="cart-total">
                        <span>Subtotal:</span>
                        <span>LKR ${this.getTotal().toFixed(2)}</span>
                    </div>
                    <div class="cart-total">
                        <span>Delivery Fee:</span>
                        <span>LKR ${this.getTotal() > 2000 ? '0.00' : '200.00'}</span>
                    </div>
                    <div class="cart-total">
                        <span>Total:</span>
                        <span>LKR ${(this.getTotal() + (this.getTotal() > 2000 ? 0 : 200)).toFixed(2)}</span>
                    </div>
                    <button class="btn btn-primary checkout-btn" id="checkout-btn">
                        <i class="fas fa-credit-card"></i> Proceed to Checkout
                    </button>
                    <button class="btn btn-secondary" id="clear-cart" style="margin-top: 1rem;">
                        <i class="fas fa-trash"></i> Clear Cart
                    </button>
                </div>
            `;
            
            cartContainer.innerHTML = cartHTML;
            
            // Add event listener to checkout button
            const checkoutBtn = document.getElementById('checkout-btn');
            if (checkoutBtn) {
                checkoutBtn.addEventListener('click', () => {
                    this.handleCheckout();
                });
            }
        }
    }

    // Handle checkout process
    handleCheckout() {
        if (this.isEmpty()) {
            this.showNotification("Your cart is empty!");
            return;
        }
        
        // In a real application, this would redirect to a payment gateway
        // For demo purposes, we'll show a success message and clear the cart
        const orderNumber = Math.floor(Math.random() * 1000000);
        const orderTotal = this.getTotal() + (this.getTotal() > 2000 ? 0 : 200);
        
        this.showNotification(
            `Order #${orderNumber} placed successfully! Total: LKR ${orderTotal.toFixed(2)}. ` +
            `Your food will be delivered in 30-45 minutes.`, 
            5000
        );
        
        // Clear cart after successful order
        this.clearCart();
        this.displayCartItems();
    }

    // Get cart summary for order confirmation
    getCartSummary() {
        const subtotal = this.getTotal();
        const deliveryFee = subtotal > 2000 ? 0 : 200;
        const total = subtotal + deliveryFee;
        
        return {
            subtotal: subtotal,
            deliveryFee: deliveryFee,
            total: total,
            itemCount: this.getItemCount(),
            items: this.cart.map(item => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                total: item.price * item.quantity
            }))
        };
    }
}

// Initialize Cart Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cartManager = new CartManager();
    
    // If on order page, display cart items
    if (window.location.pathname.includes('order.html')) {
        window.cartManager.displayCartItems();
    }
    
    // Update all cart counts on the page
    const updateAllCartCounts = () => {
        window.cartManager.updateCartCount();
    };
    
    // Update cart count when page becomes visible
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            updateAllCartCounts();
        }
    });
    
    // Update cart count when storage changes (for multi-tab support)
    window.addEventListener('storage', (e) => {
        if (e.key === 'cart') {
            window.cartManager.cart = JSON.parse(e.newValue || '[]');
            updateAllCartCounts();
            
            if (window.location.pathname.includes('order.html')) {
                window.cartManager.displayCartItems();
            }
        }
    });
});

// Export CartManager for use in other modules (if using modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CartManager;
}
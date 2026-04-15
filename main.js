document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Format Currency
    function formatMoney(amount) {
        return '₹' + amount.toFixed(2);
    }

    // Load Products Dynamically from DB
    const productGrid = document.getElementById('main-product-grid');
    function loadProducts() {
        if(!productGrid) return;
        const products = DB.getProducts();
        productGrid.innerHTML = '';
        
        if(products.length === 0) {
            productGrid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--text-secondary);">No products available right now.</p>';
            return;
        }

        products.forEach(p => {
            const cardHTML = `
                <div class="product-card" data-id="${p.id}" data-price="${p.price}" data-name="${p.name}" data-image="${p.image}">
                    <div class="product-img-wrapper">
                        <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/300x250?text=No+Image';">
                    </div>
                    <div class="product-info">
                        <div class="product-category">${p.category}</div>
                        <h3 class="product-title">${p.name}</h3>
                        <p class="product-desc">${p.desc}</p>
                        <div class="product-footer">
                            <span class="price">${formatMoney(p.price)}</span>
                            <button class="btn-add-cart">Add to Cart</button>
                        </div>
                    </div>
                </div>
            `;
            productGrid.insertAdjacentHTML('beforeend', cardHTML);
        });
    }

    loadProducts(); // Call on load

    // Cart State
    let cart = [];
    let billingInfo = {};
    let orderRefNo = '';

    // DOM Elements
    const cartBtn = document.getElementById('cart-btn');
    const closeCartBtn = document.getElementById('close-cart');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartBadge = document.getElementById('cart-badge');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');

    // Toggle Cart
    function openCart() {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // Render Cart
    function renderCart() {
        cartItemsContainer.innerHTML = '';
        
        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is empty.</div>';
        } else {
            cart.forEach((item, index) => {
                total += item.price * item.quantity;
                count += item.quantity;

                const itemData = `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                        <div class="cart-item-info">
                            <div class="cart-item-title">${item.name}</div>
                            <div class="cart-item-price">${formatMoney(item.price)}</div>
                            <div class="cart-item-actions">
                                <div class="qty-control">
                                    <button class="qty-btn dec" data-index="${index}">-</button>
                                    <span>${item.quantity}</span>
                                    <button class="qty-btn inc" data-index="${index}">+</button>
                                </div>
                                <button class="remove-btn" data-index="${index}">Remove</button>
                            </div>
                        </div>
                    </div>
                `;
                cartItemsContainer.insertAdjacentHTML('beforeend', itemData);
            });
        }

        cartBadge.innerText = count;
        cartTotalPrice.innerText = formatMoney(total);
    }

    // Add To Cart logic (using Event Delegation to support dynamically added products)
    document.addEventListener('click', (e) => {
        // Handle Add to Cart
        if (e.target.classList.contains('btn-add-cart')) {
            const btn = e.target;
            const productCard = btn.closest('.product-card');
            if(!productCard) return;

            const id = productCard.dataset.id;
            const price = parseFloat(productCard.dataset.price);
            const name = productCard.dataset.name;
            const image = productCard.dataset.image || productCard.querySelector('img').src;

            const existingItem = cart.find(item => item.id === id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ id, name, price, image, quantity: 1 });
            }

            // Animate button feedback
            const originalText = btn.innerText;
            btn.innerText = 'Added!';
            btn.style.background = '#06B6D4';
            btn.style.color = 'white';
            
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.background = '';
                btn.style.color = '';
            }, 1000);

            renderCart();
            openCart();
        }

        // Handle Quantity Increase
        if (e.target.classList.contains('inc')) {
            const index = e.target.dataset.index;
            cart[index].quantity += 1;
            renderCart();
        }

        // Handle Quantity Decrease
        if (e.target.classList.contains('dec')) {
            const index = e.target.dataset.index;
            if (cart[index].quantity > 1) {
                cart[index].quantity -= 1;
            } else {
                cart.splice(index, 1);
            }
            renderCart();
        }

        // Handle Item Removal
        if (e.target.classList.contains('remove-btn')) {
            const index = e.target.dataset.index;
            cart.splice(index, 1);
            renderCart();
        }
    });

    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            if (!targetId) return;
            closeCart();
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                window.scrollTo({
                    top: targetEl.offsetTop - 70,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Billing & Checkout Logic
    const checkoutBtn = document.querySelector('.cart-footer .btn-primary');
    
    const billingModal = document.getElementById('billing-modal');
    const closeBillingBtn = document.getElementById('close-billing');
    const billingForm = document.getElementById('billing-form');
    
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckoutBtn = document.getElementById('close-checkout');
    const confirmPaymentBtn = document.getElementById('confirm-payment-btn');

    // 1. Proceed to Billing
    if(checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if(cart.length === 0) {
                alert('Your cart is empty');
                return;
            }
            closeCart();
            billingModal.classList.add('active');
        });
    }

    if(closeBillingBtn) {
        closeBillingBtn.addEventListener('click', () => {
            billingModal.classList.remove('active');
        });
    }

    // 2. Submit Billing -> Open Payment
    if(billingForm) {
        billingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            billingInfo = {
                name: document.getElementById('billing-name').value,
                email: document.getElementById('billing-email').value,
                address: document.getElementById('billing-address').value
            };

            // Auto Generate Order Ref
            orderRefNo = 'NXT-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 100);
            document.getElementById('auto-ref-no').innerText = orderRefNo;

            let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            document.getElementById('checkout-amount-display').innerText = 'Total: ' + formatMoney(total);
            
            // Generate UPI URI
            const upiId = '8115563321@ibl';
            const upiUrl = `upi://pay?pa=${upiId}&pn=NexTech%20Store&am=${total.toFixed(2)}&cu=INR&tr=${orderRefNo}`;
            document.getElementById('qr-code-img').src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}&color=06B6D4&bgcolor=141416`;

            billingModal.classList.remove('active');
            checkoutModal.classList.add('active');
        });
    }

    if(closeCheckoutBtn) {
        closeCheckoutBtn.addEventListener('click', () => {
            checkoutModal.classList.remove('active');
        });
    }

    // 3. Confirm Payment (Save to DB, Receipt & Email)
    if(confirmPaymentBtn) {
        confirmPaymentBtn.addEventListener('click', () => {
            const userUtr = document.getElementById('user-payment-ref').value;
            const finalTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            // SAVE to DB!
            DB.addOrder({
                id: orderRefNo,
                customerName: billingInfo.name,
                customerEmail: billingInfo.email,
                total: finalTotal,
                status: 'Processing',
                tracking: '',
                date: new Date().toISOString(),
                items: [...cart],
                utr: userUtr
            });

            // Generate and download HTML receipt
            const receiptHtml = generateReceiptHTML(billingInfo, cart, finalTotal, orderRefNo, userUtr);
            downloadReceipt(receiptHtml, `Receipt_${orderRefNo}.html`);

            // Send email to Seller
            emailSeller(billingInfo, cart, finalTotal, orderRefNo, userUtr);

            alert(`Order ${orderRefNo} confirmed! Your receipt has been downloaded and seller is notified.`);
            
            // Reset
            cart = [];
            renderCart();
            checkoutModal.classList.remove('active');
            document.getElementById('user-payment-ref').value = '';
            billingForm.reset();
        });
    }

    // Generator Functions for Receipt and Email
    function generateReceiptHTML(billing, cartData, totalAmount, refNo, userUtr) {
        let itemsHTML = cartData.map(item => `
            <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.name}</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price.toFixed(2)}</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
        `).join('');

        return `
        <html>
        <head>
            <title>Receipt - Order ${refNo}</title>
            <style>
                body { font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; margin: 0; padding: 40px; background-color: #f9fafb; }
                .receipt-container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
                h1 { color: #8B5CF6; margin-top: 0; }
                .header { border-bottom: 2px solid #06B6D4; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; }
                .header-left { flex: 1; }
                .header-right { text-align: right; color: #666; }
                .details { margin-bottom: 40px; line-height: 1.6; background: #f3f4f6; padding: 20px; border-radius: 8px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                th { background: #f9fafb; text-align: left; padding: 12px; border-bottom: 2px solid #ddd; color: #666; font-weight: 600; text-transform: uppercase; font-size: 0.85rem; }
                .total-row { font-size: 1.2em; font-weight: bold; background: #f9fafb; }
                .total-row td { padding: 15px 12px; border-top: 2px solid #333; }
                .footer { margin-top: 50px; text-align: center; color: #888; font-size: 0.9em; border-top: 1px solid #eee; padding-top: 20px; }
            </style>
        </head>
        <body>
            <div class="receipt-container">
                <div class="header">
                    <div class="header-left">
                        <h1>NexTech Shop</h1>
                        <p style="margin:0; color:#666;">Premium Future Technology</p>
                    </div>
                    <div class="header-right">
                        <p style="margin:0;"><strong>Order Ref:</strong> ${refNo}</p>
                        <p style="margin:5px 0 0 0;"><strong>Date:</strong> ${new Date().toLocaleString()}</p>
                    </div>
                </div>
                
                <div class="details">
                    <h3 style="margin-top:0; color:#333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Billed To</h3>
                    <strong>Name:</strong> ${billing.name}<br>
                    <strong>Email:</strong> ${billing.email}<br>
                    <strong>Shipping Address:</strong><br> ${billing.address.replace(/\n/g, '<br>')}
                    <br><br>
                    <strong>Payment Ref ID (UPI/UTR):</strong> ${userUtr || 'Auto-Attached (' + refNo + ')'}
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Item Details</th>
                            <th style="text-align: center;">Quantity</th>
                            <th style="text-align: right;">Price</th>
                            <th style="text-align: right;">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHTML}
                        <tr class="total-row">
                            <td colspan="3" style="text-align: right;">Total Amount Paid:</td>
                            <td style="text-align: right; color: #8B5CF6;">₹${totalAmount.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>
                
                <div class="footer">
                    <p>Thank you for shopping with NexTech! Your order is being processed.</p>
                    <p>For support, please contact support@nextech.com with your Order Reference.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    function downloadReceipt(htmlContent, fileName) {
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function emailSeller(billing, cartData, totalAmount, refNo, userUtr) {
        const sellerMail = 'seller@nextech.com'; 
        const subject = `[New Order] Payment Received - Ref: ${refNo}`;
        
        let body = `Hello NexTech Seller,\n\nYou have received a new paid order!\n\n`;
        body += `--- PAYMENT DETAILS ---\n`;
        body += `Order Auto Ref: ${refNo}\n`;
        body += `Customer UTR/UPI Ref: ${userUtr || 'Auto System Entry'}\n`;
        body += `Total Amount Paid: ₹${totalAmount.toFixed(2)}\n\n`;
        body += `--- BUYER DETAILS ---\n`;
        body += `Name: ${billing.name}\n`;
        body += `Email: ${billing.email}\n`;
        body += `Shipping Address:\n${billing.address}\n\n`;
        body += `--- ORDER ITEMS ---\n`;
        cartData.forEach(item => {
            body += `- ${item.quantity}x ${item.name} (₹${item.price.toFixed(2)} each)\n`;
        });
        
        body += `\nPlease check your Admin Dashboard for full status details.\n\nThank you,\nSystem Notification`;
        
        const mailto = `mailto:${sellerMail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailto;
    }
});

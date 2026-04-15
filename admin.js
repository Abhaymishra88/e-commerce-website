document.addEventListener('DOMContentLoaded', () => {
    // Admin Login Logic
    const loginOverlay = document.getElementById('login-overlay');
    const loginBtn = document.getElementById('admin-login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            const u = document.getElementById('admin-user').value;
            const p = document.getElementById('admin-pass').value;
            if (u === 'admin' && p === '1234') {
                loginOverlay.style.opacity = '0';
                setTimeout(() => loginOverlay.style.display = 'none', 300);
            } else {
                document.getElementById('login-error').style.display = 'block';
            }
        });
    }

    // Navigation
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(btn.dataset.target).classList.add('active');
        });
    });

    // Load Products
    const productList = document.getElementById('admin-product-list');
    function renderProducts() {
        const products = DB.getProducts();
        productList.innerHTML = '';
        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${p.image}" class="thumb" onerror="this.src='https://via.placeholder.com/50'"></td>
                <td><strong>${p.name}</strong></td>
                <td>${p.category}</td>
                <td>₹${parseFloat(p.price).toFixed(2)}</td>
                <td>
                    <button class="btn-danger delete-product" data-id="${p.id}">Remove</button>
                </td>
            `;
            productList.appendChild(tr);
        });

        // Delete handlers
        document.querySelectorAll('.delete-product').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if(confirm('Are you sure you want to remove this product from the website?')) {
                    DB.deleteProduct(e.target.dataset.id);
                    renderProducts();
                }
            });
        });
    }

    // Load Orders
    const orderList = document.getElementById('admin-order-list');
    function renderOrders() {
        const orders = DB.getOrders();
        orderList.innerHTML = '';
        orders.forEach(o => {
            let statusBadge = '';
            if(o.status === 'Shipped' || o.status === 'Delivered') statusBadge = `<span class="badge-success">${o.status}</span>`;
            else statusBadge = `<span class="badge-warning">${o.status}</span>`;

            const dateStr = new Date(o.date).toLocaleDateString();

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${o.id}</strong></td>
                <td>${dateStr}</td>
                <td>${o.customerName}<br><small style="color:var(--text-secondary)">${o.customerEmail}</small></td>
                <td>₹${parseFloat(o.total).toFixed(2)}</td>
                <td>${statusBadge}<br><small style="color:var(--text-secondary)">${o.tracking || 'No tracking yet'}</small></td>
                <td>
                    <button class="btn-primary edit-order" style="padding:4px 8px; font-size:0.8rem;" data-id="${o.id}">Update</button>
                </td>
            `;
            orderList.appendChild(tr);
        });

        // Edit handlers
        document.querySelectorAll('.edit-order').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const order = DB.getOrders().find(o => o.id === id);
                if(order) {
                    document.getElementById('o-id').value = order.id;
                    document.getElementById('o-status').value = order.status || 'Processing';
                    document.getElementById('o-track').value = order.tracking || '';
                    document.getElementById('update-order-modal').classList.add('active');
                }
            });
        });
    }

    // Add Product Modal
    const addProductModal = document.getElementById('add-product-modal');
    document.getElementById('open-add-product').addEventListener('click', () => {
        addProductModal.classList.add('active');
    });
    document.getElementById('close-modal').addEventListener('click', () => {
        addProductModal.classList.remove('active');
    });

    document.getElementById('add-product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const p = {
            id: 'PROD-' + Date.now(),
            name: document.getElementById('p-name').value,
            category: document.getElementById('p-cat').value,
            price: parseFloat(document.getElementById('p-price').value),
            image: document.getElementById('p-img').value,
            desc: document.getElementById('p-desc').value
        };
        DB.addProduct(p);
        addProductModal.classList.remove('active');
        e.target.reset();
        renderProducts();
    });

    // Update Order Modal
    const updateOrderModal = document.getElementById('update-order-modal');
    document.getElementById('close-order-modal').addEventListener('click', () => {
        updateOrderModal.classList.remove('active');
    });

    document.getElementById('update-order-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('o-id').value;
        const status = document.getElementById('o-status').value;
        const track = document.getElementById('o-track').value;
        
        DB.updateOrderStatus(id, status, track);
        updateOrderModal.classList.remove('active');
        renderOrders();
    });

    // Initial Load
    renderProducts();
    renderOrders();
});

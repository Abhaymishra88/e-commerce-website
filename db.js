// DB - Local Storage Database Simulator
const DB = {
    init: function() {
        if (!localStorage.getItem('products')) {
            const initialProducts = [
                { 
                    id: '1', 
                    name: 'NeonFlow Wireless Headphones', 
                    category: 'Audio', 
                    price: 3499.00, 
                    image: 'C:/Users/abhay/.gemini/antigravity/brain/6fd637dc-62ef-410c-b757-f0315241c4a1/product_headphones_1776183929078.png', 
                    desc: 'Immersive studio-quality sound with adaptive noise cancellation and sleek LED accents.' 
                },
                { 
                    id: '2', 
                    name: 'Eclipse Smartwatch', 
                    category: 'Wearables', 
                    price: 5999.00, 
                    image: 'C:/Users/abhay/.gemini/antigravity/brain/6fd637dc-62ef-410c-b757-f0315241c4a1/product_watch_1776183945156.png', 
                    desc: 'Aerospace-grade titanium frame with a next-gen holographic display interface.' 
                },
                { 
                    id: '3', 
                    name: 'AeroVR Headset', 
                    category: 'Virtual Reality', 
                    price: 8999.00, 
                    image: 'C:/Users/abhay/.gemini/antigravity/brain/6fd637dc-62ef-410c-b757-f0315241c4a1/product_vr_1776183962158.png', 
                    desc: 'State-of-the-art VR headset delivering unparalleled 8K resolution and comfort.' 
                }
            ];
            localStorage.setItem('products', JSON.stringify(initialProducts));
        }

        if (!localStorage.getItem('orders')) {
            const initialOrders = [
                { 
                    id: 'NXT-901234', 
                    customerName: 'Aman Verma', 
                    customerEmail: 'aman@example.com',
                    total: 3499.00, 
                    status: 'Shipped', 
                    tracking: 'Delhivery: DEL12345678IN', 
                    date: new Date().toISOString() 
                }
            ];
            localStorage.setItem('orders', JSON.stringify(initialOrders));
        }
    },
    
    getProducts: function() {
        return JSON.parse(localStorage.getItem('products')) || [];
    },
    
    addProduct: function(product) {
        const products = this.getProducts();
        products.push(product);
        localStorage.setItem('products', JSON.stringify(products));
    },
    
    deleteProduct: function(id) {
        let products = this.getProducts();
        products = products.filter(p => String(p.id) !== String(id));
        localStorage.setItem('products', JSON.stringify(products));
    },
    
    getOrders: function() {
        return JSON.parse(localStorage.getItem('orders')) || [];
    },
    
    addOrder: function(order) {
        const orders = this.getOrders();
        orders.unshift(order); // Add newer orders to the top
        localStorage.setItem('orders', JSON.stringify(orders));
    },

    updateOrderStatus: function(id, newStatus, trackingInfo) {
        let orders = this.getOrders();
        let order = orders.find(o => o.id === id);
        if(order) {
            order.status = newStatus;
            order.tracking = trackingInfo;
            localStorage.setItem('orders', JSON.stringify(orders));
        }
    }
};

DB.init();

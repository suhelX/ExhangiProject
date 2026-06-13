// ==========================================
// INTEGRATED ADVANCED EXCHANGE LOGIC STORAGE
// ==========================================

const targetBrands = ["Levi's", "Peter England", "Louis Philippe", "Allen Solly", "Puma", "Nike", "Zara", "Roadster", "Snitch"];
const targetColors = ["Red", "Blue", "Black", "White", "Navy Blue", "Olive Green", "Crimson Red", "Grey"];
const baseBlueprints = [
    { category: "Shirt", pattern: "Slim Fit Casual Cotton", basePrice: 1200, img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400" },
    { category: "Shoes", pattern: "AlphaFly Premium Run", basePrice: 2900, img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400" },
    { category: "T-Shirt", pattern: "Classic Solid Polo Fit", basePrice: 700, img: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400" }
];

let globalDatabase = [];
let filteredInventory = [];
let selectedProduct = null;
let activeExchangeApplied = false;
let finalCalculatedBill = 0;
let generatedSimulationOTP = "";
let customUploadedImageBase64 = "";

// State to store old product verification image metadata
let userExchangeCapturedPhotoBase64 = "";
let videoStreamObject = null;

function compileDatabase() {
    let internalId = 1;
    baseBlueprints.forEach((blueprint) => {
        targetBrands.forEach((brand, bIndex) => {
            let colorPick = targetColors[bIndex % targetColors.length];
            globalDatabase.push({
                id: internalId++,
                category: blueprint.category,
                brand: brand,
                color: colorPick,
                name: `${brand} ${colorPick} ${blueprint.pattern}`,
                price: blueprint.basePrice + (bIndex * 15),
                mrp: Math.round((blueprint.basePrice + (bIndex * 15)) * 1.7),
                image: blueprint.img
            });
        });
    });
}

function renderMainCatalogGrid() {
    const grid = document.getElementById('home-product-grid');
    if(!grid) return; grid.innerHTML = "";
    
    // Check if any item matches the search query
    if (filteredInventory.length === 0) {
        grid.innerHTML = `
            <div class="col-span-2 md:col-span-3 lg:col-span-4 text-center py-12 space-y-2">
                <i class="fa-solid fa-folder-open text-gray-300 text-4xl"></i>
                <p class="text-xs font-bold text-gray-400">Aapki search ke mutabik koi product nahi mila. Kuch aur keyword try karein!</p>
            </div>`;
        return;
    }

    filteredInventory.forEach(item => {
        grid.innerHTML += `
            <div onclick="viewProductDetails(${item.id})" class="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between cursor-pointer">
                <div class="h-44 bg-gray-50 flex items-center justify-center p-3 relative">
                    <img src="${item.image}" class="max-h-full object-contain mx-auto">
                    <span class="absolute bottom-2 right-2 bg-black/70 text-white text-[9px] font-black px-1.5 rounded">${item.color}</span>
                </div>
                <div class="p-3 border-t">
                    <span class="text-[9px] text-blue-600 font-black uppercase block">${item.category} • ${item.brand}</span>
                    <h3 class="text-xs font-bold text-gray-800 truncate mt-0.5">${item.name}</h3>
                    <div class="flex items-center space-x-2 mt-1">
                        <span class="text-sm font-black text-green-700">₹${item.price}</span>
                        <span class="text-[11px] text-gray-400 line-through">₹${item.mrp}</span>
                    </div>
                </div>
            </div>`;
    });
}

function viewProductDetails(id) {
    selectedProduct = globalDatabase.find(p => p.id === id);
    document.getElementById('detail-image').src = selectedProduct.image;
    document.getElementById('detail-category').innerText = `${selectedProduct.category} | ${selectedProduct.brand}`;
    document.getElementById('detail-title').innerText = selectedProduct.name;
    document.getElementById('detail-price').innerText = `₹${selectedProduct.price}`;
    document.getElementById('detail-mrp').innerText = `₹${selectedProduct.mrp}`;
    
    // Clear old state forms
    document.getElementById('exchange-input-section').classList.add('hidden');
    stopActiveCameraEngine();
    userExchangeCapturedPhotoBase64 = "";
    document.getElementById('exchange-preview-img').classList.add('hidden');
    document.getElementById('camera-placeholder-text').classList.remove('hidden');
    activeExchangeApplied = false;
    
    navigateToPage('detail');
}

function navigateToPage(pageId) {
    document.querySelectorAll('.page-view').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${pageId}`).classList.add('active');
    window.scrollTo(0,0);
}

function stopActiveCameraEngine() {
    if (videoStreamObject) {
        videoStreamObject.getTracks().forEach(track => track.stop());
        videoStreamObject = null;
    }
    document.getElementById('camera-stream').classList.add('hidden');
    document.getElementById('btn-capture-snapshot').classList.add('hidden');
}

// ROUTING MATRIX DOM HANDLERS
window.addEventListener('DOMContentLoaded', () => {
    compileDatabase();
    filteredInventory = [...globalDatabase];

    // Category click tabs filter management integration
    document.querySelectorAll('.category-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
            const targetTab = e.currentTarget;
            targetTab.classList.add('active');
            
            const categorySelected = targetTab.getAttribute('data-cat');
            if (categorySelected === 'all') {
                filteredInventory = [...globalDatabase];
            } else {
                filteredInventory = globalDatabase.filter(p => p.category === categorySelected);
            }
            // Reset search bar when switching tabs
            const searchBar = document.getElementById('search-bar');
            if (searchBar) searchBar.value = "";
            
            const banner = document.getElementById('search-status-banner');
            if(banner) banner.classList.add('hidden');

            renderMainCatalogGrid();
        });
    });

    setTimeout(() => {
        document.getElementById('splash-screen').style.opacity = '0';
        setTimeout(() => document.getElementById('splash-screen').style.display = 'none', 500);
    }, 800);

    // Login system handlers
    document.getElementById('form-login').addEventListener('submit', (e) => {
        e.preventDefault();
        generatedSimulationOTP = Math.floor(1000 + Math.random() * 9000).toString();
        document.getElementById('form-otp').classList.remove('hidden');
        document.getElementById('otp-hint-box').innerHTML = `🔑 OTP Validation Security Key: <strong class='text-red-600 underline'>${generatedSimulationOTP}</strong>`;
    });

    document.getElementById('form-otp').addEventListener('submit', (e) => {
        e.preventDefault();
        if(document.getElementById('login-otp').value === generatedSimulationOTP) {
            document.getElementById('page-login').classList.add('hidden');
            document.getElementById('app-main-layout').classList.remove('hidden');
            renderMainCatalogGrid();
            navigateToPage('home');
        } else { alert("Invalid access key!"); }
    });

    // =============================================================
    // SMART FLIPKART-STYLE SEARCH ENGINE REGISTRY UPGRADE
    // =============================================================
    document.getElementById('search-bar').addEventListener('input', (e) => {
        let val = e.target.value.toLowerCase().trim();
        const banner = document.getElementById('search-status-banner');
        const countBadge = document.getElementById('search-count-badge');

        if (val === "") {
            // Agar search bar khali hai toh poora catalog wapas dikhao
            filteredInventory = [...globalDatabase];
            if (banner) banner.classList.add('hidden');
        } else {
            // Smart matching across multiple properties (Name, Brand, Category, Color)
            filteredInventory = globalDatabase.filter(p => {
                const matchName = p.name ? p.name.toLowerCase().includes(val) : false;
                const matchBrand = p.brand ? p.brand.toLowerCase().includes(val) : false;
                const matchCategory = p.category ? p.category.toLowerCase().includes(val) : false;
                const matchColor = p.color ? p.color.toLowerCase().includes(val) : false;
                
                return matchName || matchBrand || matchCategory || matchColor;
            });

            // Status indicator banner show/hide management
            if (banner && countBadge) {
                banner.classList.remove('hidden');
                countBadge.innerText = `${filteredInventory.length} Items Found`;
            }
        }
        renderMainCatalogGrid();
    });

    // Admin product catalog submission pipeline
    document.getElementById('btn-toggle-admin').addEventListener('click', () => document.getElementById('admin-panel-overlay').classList.remove('hidden'));
    document.getElementById('btn-close-admin').addEventListener('click', () => document.getElementById('admin-panel-overlay').classList.add('hidden'));
    
    document.getElementById('admin-product-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            document.getElementById('upload-file-name').innerText = `Uploaded: ${file.name}`;
            const reader = new FileReader();
            reader.onload = (event) => customUploadedImageBase64 = event.target.result;
            reader.readAsDataURL(file);
        }
    });

    document.getElementById('form-admin-upload').addEventListener('submit', (e) => {
        e.preventDefault();
        if(!customUploadedImageBase64) { alert("Please attach a catalog picture"); return; }
        
        const newProduct = {
            id: Date.now(),
            category: document.getElementById('admin-product-category').value,
            brand: document.getElementById('admin-product-brand').value,
            color: document.getElementById('admin-product-color').value,
            name: `${document.getElementById('admin-product-brand').value} ${document.getElementById('admin-product-color').value} ${document.getElementById('admin-product-pattern').value}`,
            price: parseInt(document.getElementById('admin-product-price').value),
            mrp: parseInt(document.getElementById('admin-product-mrp').value),
            image: customUploadedImageBase64
        };
        globalDatabase.unshift(newProduct);
        filteredInventory = [...globalDatabase];
        renderMainCatalogGrid();
        document.getElementById('admin-panel-overlay').classList.add('hidden');
        alert("New Product Uploaded Successfully into active catalog grid!");
    });

    // ==========================================
    // ADVANCED HARDWARE LIVE CAMERA CONTROLLER
    // ==========================================
    document.getElementById('btn-activate-camera').addEventListener('click', async () => {
        document.getElementById('camera-placeholder-text').classList.add('hidden');
        document.getElementById('exchange-preview-img').classList.add('hidden');
        const videoElement = document.getElementById('camera-stream');
        
        try {
            // Trigger native mobile/desktop front/back media streams camera hardware
            videoStreamObject = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" }, // Prioritize main back camera for product photography
                audio: false
            });
            videoElement.srcObject = videoStreamObject;
            videoElement.classList.remove('hidden');
            document.getElementById('btn-capture-snapshot').classList.remove('hidden');
        } catch (err) {
            alert("Camera device access denied or unavailable. Please use 'Choose Gallery' fallback option instead!");
            document.getElementById('camera-placeholder-text').classList.remove('hidden');
        }
    });

    // CAPTURE CAMERA SNAPSHOT BUTTON CLICK
    document.getElementById('btn-capture-snapshot').addEventListener('click', () => {
        const video = document.getElementById('camera-stream');
        const canvas = document.getElementById('camera-canvas');
        const previewImg = document.getElementById('exchange-preview-img');
        
        if (videoStreamObject) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            // Extract raw data base64 url parameters
            userExchangeCapturedPhotoBase64 = canvas.toDataURL('image/jpeg');
            previewImg.src = userExchangeCapturedPhotoBase64;
            
            // Stop stream and clean viewport layout context structures
            stopActiveCameraEngine();
            previewImg.classList.remove('hidden');
        }
    });

    // FALLBACK GALLERY FILE PICKER LISTENER
    document.getElementById('exchange-file-fallback').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            stopActiveCameraEngine();
            document.getElementById('camera-placeholder-text').classList.add('hidden');
            const reader = new FileReader();
            reader.onload = (event) => {
                userExchangeCapturedPhotoBase64 = event.target.result;
                const previewImg = document.getElementById('exchange-preview-img');
                previewImg.src = userExchangeCapturedPhotoBase64;
                previewImg.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        }
    });

    // TRIGGER BUTTON FOR SHOWING FORM OVERLAY PANELS
    document.getElementById('btn-exchange-buy').addEventListener('click', () => {
        document.getElementById('exchange-input-section').classList.remove('hidden');
    });

    // DYNAMIC DISCOUNT FORMULATION ALGORITHM LOGIC BASED ON CONDITION INPUTS
    document.getElementById('btn-verify-exchange').addEventListener('click', () => {
        if (!userExchangeCapturedPhotoBase64) {
            alert("🚨 Exchange cancel! Pehle live camera click karke ya gallery se product ka clear photo upload karein taaki condition manual check ho sake.");
            return;
        }

        activeExchangeApplied = true;

        // Base parameters value estimation rules formulas
        let ageFactor = document.getElementById('ex-age').value;
        let damageFactor = document.getElementById('ex-damage').value;
        let fadingFactor = document.getElementById('ex-fading').value;

        // Dynamic pricing deduction weights calculations setup
        let discountPercent = 45; // Start base model reference discount cap at 45%

        if (ageFactor === "3-12") discountPercent -= 10;
        else if (ageFactor === "12+") discountPercent -= 20;

        if (damageFactor === "minor") discountPercent -= 15;
        else if (damageFactor === "major") discountPercent -= 25;

        if (fadingFactor === "medium") discountPercent -= 5;
        else if (fadingFactor === "heavy") discountPercent -= 10;

        // Maintain baseline structural minimum floor criteria limit bounds index protection
        if (discountPercent < 5) discountPercent = 5; 

        let calculatedDeduction = Math.round(selectedProduct.price * (discountPercent / 100));
        finalCalculatedBill = selectedProduct.price - calculatedDeduction;

        // Sync values to billing matrix outputs presentation panel rows
        document.getElementById('bill-base-price').innerText = `₹${selectedProduct.price}`;
        document.getElementById('bill-exchange-row').classList.remove('hidden');
        document.getElementById('bill-exchange-discount').innerText = `-₹${calculatedDeduction} (${discountPercent}% Estimated Off)`;
        document.getElementById('bill-final-payable').innerText = `₹${finalCalculatedBill}`;

        navigateToPage('checkout');
    });

    // Checkout processing navigation
    document.getElementById('btn-direct-buy').addEventListener('click', () => {
        activeExchangeApplied = false;
        finalCalculatedBill = selectedProduct.price;
        document.getElementById('bill-base-price').innerText = `₹${selectedProduct.price}`;
        document.getElementById('bill-exchange-row').classList.add('hidden');
        document.getElementById('bill-final-payable').innerText = `₹${finalCalculatedBill}`;
        navigateToPage('checkout');
    });

    document.getElementById('form-checkout').addEventListener('submit', (e) => {
        e.preventDefault();
        document.getElementById('payment-final-tag').innerText = `₹${finalCalculatedBill}`;
        navigateToPage('payment');
    });

    document.getElementById('btn-confirm-order').addEventListener('click', () => {
        document.getElementById('success-item-name').innerText = selectedProduct.name;
        document.getElementById('success-item-bill').innerText = `₹${finalCalculatedBill}`;
        navigateToPage('success');
    });

    document.getElementById('btn-success-home').addEventListener('click', () => navigateToPage('home'));
    document.getElementById('logo-btn').addEventListener('click', () => navigateToPage('home'));
    document.getElementById('back-to-bazar').addEventListener('click', () => navigateToPage('home'));
    document.getElementById('back-to-detail').addEventListener('click', () => navigateToPage('detail'));
});
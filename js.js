/* ============================================================
   مطعم مذاق — Main JavaScript (Modern Edition)
   ============================================================ */

"use strict";

/* ══════════════════════════════════════════════
   1. PRELOADER
   ══════════════════════════════════════════════ */
const preloader = document.getElementById("preloader");

window.addEventListener("load", () => {
    setTimeout(() => {
        preloader.classList.add("hidden");
        // Start scroll-reveal after preloader hides
        revealOnScroll();
    }, 1200);
});

/* ══════════════════════════════════════════════
   2. CUSTOM CURSOR  (desktop only)
   ══════════════════════════════════════════════ */
const cursorDot = document.querySelector(".cursor-dot");
const cursorOutline = document.querySelector(".cursor-outline");

/* ══════════════════════════════════════════════
   AUTH / USERS
   ══════════════════════════════════════════════ */
const loginBtn = document.getElementById("loginBtn");
const loginModal = document.getElementById("loginModal");
const registerModal = document.getElementById("registerModal");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
let currentUser = null;

function getUsers() {
    return JSON.parse(localStorage.getItem("users") || "[]");
}
function saveUsers(u) {
    localStorage.setItem("users", JSON.stringify(u));
}
function initDefaultUsers() {
    const users = getUsers();
    if (!users.find(u => u.email === "admin@admin")) {
        users.push({ email: "admin@admin", pass: "admin", role: "admin" });
        saveUsers(users);
    }
}
function getCurrentUser() {
    const u = localStorage.getItem("currentUser");
    if (u) return JSON.parse(u);
    return null;
}
function setCurrentUser(u) {
    if (u) localStorage.setItem("currentUser", JSON.stringify(u));
    else localStorage.removeItem("currentUser");
    currentUser = u;
    updateNav();
}
function logout() {
    setCurrentUser(null);
}

function updateNav() {
    if (currentUser) {
        loginBtn.textContent = `مرحبا، ${currentUser.email}`;
        loginBtn.onclick = logout;
        if (currentUser.role === "admin") {
            // show admin section button
            let btn = document.getElementById("adminBtn");
            if (!btn) {
                btn = document.createElement("button");
                btn.id = "adminBtn";
                btn.className = "btn-login";
                btn.textContent = "لوحة التحكم";
                btn.addEventListener("click", () => {
                    document.getElementById("adminSection").classList.remove("hidden");
                    renderOrders();
                });
                loginBtn.parentElement.insertBefore(btn, loginBtn.nextSibling);
            }
            // automatically open admin on login
            renderOrders();
            document.getElementById("adminSection").classList.remove("hidden");
        }
    } else {
        if (loginBtn) {
            loginBtn.textContent = "دخول";
            loginBtn.onclick = showLogin;
        }
        const adminBtn = document.getElementById("adminBtn");
        if (adminBtn) adminBtn.remove();
        document.getElementById("adminSection").classList.add("hidden");
    }
}

function showLogin() {
    if (loginModal) loginModal.classList.add("open");
}
function showRegister() {
    if (registerModal) registerModal.classList.add("open");
}
function closeAuthModals() {
    if (loginModal) loginModal.classList.remove("open");
    if (registerModal) registerModal.classList.remove("open");
}

// API Settings Modal
const apiSettingsModal = document.getElementById("apiSettingsModal");
const apiSettingsBtn = document.getElementById("apiSettingsBtn");
const apiKeyForm = document.getElementById("apiKeyForm");

function showApiSettings() {
    if (apiSettingsModal) {
        apiSettingsModal.classList.add("open");
        // Pre-fill with current key (masked)
        const keyInput = document.getElementById("apiKeyInput");
        if (keyInput) {
            keyInput.value = "";
            keyInput.placeholder = "قم بلصق مفتاح API جديد (أو اضغط إدخال للإبقاء على الحالي)";
        }
    }
}

if (apiSettingsBtn) {
    apiSettingsBtn.addEventListener("click", showApiSettings);
}

if (apiKeyForm) {
    apiKeyForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const keyInput = document.getElementById("apiKeyInput");
        const newKey = keyInput.value.trim();
        
        if (newKey) {
            window.setSpoonacularApiKey(newKey);
            if (apiSettingsModal) apiSettingsModal.classList.remove("open");
            // Show success message
            const msg = document.createElement("div");
            msg.style.cssText = `
                position: fixed; top: 20px; right: 20px; 
                background: var(--gold); color: var(--bg-dark);
                padding: 1rem 1.5rem; border-radius: 8px;
                z-index: 10000; font-weight: bold;
            `;
            msg.textContent = "✓ تم تحديث مفتاح API بنجاح!";
            document.body.appendChild(msg);
            setTimeout(() => msg.remove(), 3000);
        }
    });
}

// initialize users and current user on load
initDefaultUsers();
currentUser = getCurrentUser();
updateNav();

if (window.matchMedia("(pointer: fine)").matches) {
    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorDot.style.left = mouseX + "px";
        cursorDot.style.top = mouseY + "px";
    });

    // Smooth trailing outline
    function animateCursor() {
        outlineX += (mouseX - outlineX) * 0.12;
        outlineY += (mouseY - outlineY) * 0.12;
        cursorOutline.style.left = outlineX + "px";
        cursorOutline.style.top = outlineY + "px";
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Grow cursor on interactive elements
    const interactives = "a, button, .filter-btn, .menu-card, .band-item";
    document.querySelectorAll(interactives).forEach(el => {
        el.addEventListener("mouseenter", () => {
            cursorOutline.style.width = "56px";
            cursorOutline.style.height = "56px";
            cursorOutline.style.borderColor = "rgba(212,168,83,0.9)";
        });
        el.addEventListener("mouseleave", () => {
            cursorOutline.style.width = "36px";
            cursorOutline.style.height = "36px";
            cursorOutline.style.borderColor = "rgba(212,168,83,0.5)";
        });
    });
}

/* ══════════════════════════════════════════════
   3. HEADER — SCROLL SHRINK + ACTIVE NAV
   ══════════════════════════════════════════════ */
const header = document.getElementById("header");
const navItems = document.querySelectorAll(".nav-item");
const sections = document.querySelectorAll("section[id]");

window.addEventListener("scroll", () => {
    /* Shrink header */
    header.classList.toggle("scrolled", window.scrollY > 60);

    /* Back-to-top button */
    backTopBtn.classList.toggle("visible", window.scrollY > 400);

    /* Active nav highlight */
    let current = "";
    sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - 120) {
            current = sec.getAttribute("id");
        }
    });
    navItems.forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${current}`
        );
    });

    /* Scroll reveal */
    revealOnScroll();

    /* Progress bar */
    const progress = document.getElementById("progressBar");
    if (progress) {
        const scrollTop = window.scrollY;
        const docHeight = document.body.scrollHeight - window.innerHeight;
        const pct = (scrollTop / docHeight) * 100;
        progress.style.width = pct + "%";
    }
}, { passive: true });

/* ══════════════════════════════════════════════
   4. MOBILE BURGER MENU
   ══════════════════════════════════════════════ */
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");

burger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    burger.classList.toggle("open", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
});

// Close menu when a link is clicked
navLinks.querySelectorAll(".nav-item").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
    });
});

/* ══════════════════════════════════════════════
   5. HERO PARTICLES
   ══════════════════════════════════════════════ */
function createParticles() {
    const container = document.getElementById("particles");
    if (!container) return;

    const count = window.innerWidth < 768 ? 15 : 30;

    for (let i = 0; i < count; i++) {
        const p = document.createElement("div");
        p.classList.add("particle");

        const size = Math.random() * 4 + 2;          // 2–6 px
        const left = Math.random() * 100;             // % across
        const delay = Math.random() * 10;              // stagger
        const dur = Math.random() * 12 + 8;         // 8–20 s

        p.style.cssText = `
            width:${size}px; height:${size}px;
            left:${left}%;
            bottom:-10px;
            animation-duration:${dur}s;
            animation-delay:${delay}s;
        `;
        container.appendChild(p);
    }
}
createParticles();

/* ══════════════════════════════════════════════
   6. ANIMATED COUNTER (Hero Stats)
   ══════════════════════════════════════════════ */
function animateCounters() {
    const counters = document.querySelectorAll(".stat-num");
    counters.forEach(counter => {
        if (counter.dataset.animated) return;
        counter.dataset.animated = "true";

        const target = parseInt(counter.dataset.target, 10);
        const duration = 1800;
        const step = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            counter.textContent = Math.floor(current).toLocaleString("ar-EG");
        }, 16);
    });
}

// Trigger counter when hero is visible
const heroSection = document.querySelector(".hero");
const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) animateCounters();
    });
}, { threshold: 0.3 });
if (heroSection) heroObserver.observe(heroSection);

/* ══════════════════════════════════════════════
   7. MENU DATA + RENDERING + FILTER
   ══════════════════════════════════════════════ */
// Spoonacular API Configuration
// Get your free API key from: https://spoonacular.com/food-api/console/
// Free tier includes 150 requests per day (sufficient for development)
let SPOONACULAR_API_KEY = localStorage.getItem("spoonacular_api_key") || "1e4b7945f6944a98b21f87ed13e88f55";
const SPOONACULAR_BASE_URL = "https://api.spoonacular.com/recipes";

// menu data will come from API; fallback only if API fails
let menuData = [];

function transformSpoonacularRecipe(recipe, index) {
    // Transform Spoonacular recipe response to our menu format
    const categories = {
        "appetizer": "appetizers",
        "main course": "grills",
        "side dish": "sides",
        "dessert": "desserts",
        "salad": "salads",
        "pasta": "pasta",
        "soup": "soups",
        "bread": "bread",
        "breakfast": "breakfast",
        "snack": "appetizers",
        "drink": "drinks",
        "sauce": "appetizers",
        "beverage": "drinks"
    };

    const dishTypes = recipe.dishTypes || [];
    const category = categories[dishTypes[0]?.toLowerCase()] || "grills";

    // Generate a realistic price based on recipe complexity
    const complexity = (recipe.spoonacularScore || 50) / 100;
    const basePrice = 30;
    const price = Math.floor(basePrice + (complexity * 100));

    return {
        id: recipe.id || index + 1,
        name: recipe.title || "غير معروف",
        category: category,
        tags: dishTypes.slice(0, 2).map(t => t.charAt(0).toUpperCase() + t.slice(1)) || ["طبق"],
        desc: recipe.summary ? recipe.summary.replace(/<[^>]*>/g, '').substring(0, 120) + "..." : "طبق لذيذ ومميز",
        details: [
            `الوقت: حوالي ${recipe.readyInMinutes || 30} دقيقة`,
            `الحصص: ${recipe.servings || 4} أشخاص`
        ],
        price: price,
        rating: Math.min(5, (recipe.spoonacularScore / 20).toFixed(1)) || 4.5,
        badge: recipe.vegan ? "نباتي" : recipe.glutenFree ? "خالي من الجلوتين" : (recipe.dairyFree ? "خالي من الألبان" : null),
        img: recipe.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
    };
}

function loadMenuFromApi() {
    // Try to load from Spoonacular API with variety
    const queries = ["grilled", "pasta", "salad", "dessert", "soup", "burger", "pizza", "chicken"];
    const randomQuery = queries[Math.floor(Math.random() * queries.length)];
    
    const url = `${SPOONACULAR_BASE_URL}/complexSearch?apiKey=${SPOONACULAR_API_KEY}&query=${randomQuery}&number=9&addRecipeInformation=true&addTasteData=true&fillIngredients=true&sort=popularity`;
    
    fetch(url)
        .then(r => {
            if (!r.ok) {
                if (r.status === 402) {
                    throw new Error('API quota exceeded - using fallback menu');
                }
                throw new Error(`HTTP ${r.status}`);
            }
            return r.json();
        })
        .then(data => {
            if (data.results && data.results.length > 0) {
                menuData = data.results.map((recipe, idx) => transformSpoonacularRecipe(recipe, idx));
                renderMenu(menuData);
                console.log(`✓ Loaded ${menuData.length} recipes from Spoonacular API`);
            } else {
                throw new Error('No recipes found');
            }
        })
        .catch(error => {
            console.log('ℹ Spoonacular API issue:', error.message, '→ Using fallback menu');
            // API failed; use fallback dataset
            menuData = fallbackMenu;
            renderMenu(menuData);
        });
}

// Option to set custom API key
window.setSpoonacularApiKey = function(key) {
    if (key && key.trim()) {
        SPOONACULAR_API_KEY = key.trim();
        localStorage.setItem("spoonacular_api_key", key.trim());
        console.log("✓ API key updated. Reloading menu...");
        loadMenuFromApi();
    }
};

// fallback data (only shown when API unavailable)
const fallbackMenu = [
    {
        id: 1,
        name: "مشويات مشكلة",
        category: "grills",
        tags: ["مشويات", "لحم"],
        desc: "تشكيلة من أفخر قطع اللحوم المشوية على الفحم مع التوابل الفريدة.",
        details: ["مكونات: لحم، فلفل، ثوم، بهارات" , "السعرات: 750 سعرة"],
        price: 150,
        rating: 4.9,
        badge: "الأكثر طلباً",
        img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 2,
        name: "باستا ألفريدو",
        category: "pasta",
        tags: ["إيطالي", "باستا"],
        desc: "باستا ناعمة بصوص الكريمة والجبن الإيطالي الأصيل مع قطع الدجاج المشوي.",
        details: ["مكونات: باستا، كريمة، جبن بارميزان", "السعرات: 620 سعرة"],
        price: 85,
        rating: 4.7,
        img: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 3,
        name: "سلطة سيزر",
        category: "salads",
        tags: ["صحي", "سلطة"],
        desc: "خس طازج مع صدور الدجاج المشوية وخبز الكرتون وصوص السيزر الكلاسيكي.",
        details: ["مكونات: خس، دجاج، صوص سيزر", "السعرات: 320 سعرة"],
        price: 45,
        rating: 4.6,
        img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 4,
        name: "كيكة الشوكولاتة",
        category: "desserts",
        tags: ["حلويات", "شوكولاتة"],
        desc: "كيكة الشوكولاتة البلجيكية الغنية مع كريمة الفانيليا والمكسرات.",
        details: ["مكونات: شوكولاتة، دقيق، فانيليا", "السعرات: 500 سعرة"],
        price: 60,
        rating: 4.8,
        badge: "جديد",
        img: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
    },
    // add more items as needed for competitiveness
    {
        id: 5,
        name: "برجر الشيف",
        category: "grills",
        tags: ["برجر","لحم"],
        desc: "لحم بقري طازج 200 جرام بالجبن الشيدر والخضار الطازجة وصوص خاص.",
        details: ["مكونات: لحم بقري، جبن شيدر، صوص خاص", "السعرات: 890 سعرة"],
        price: 95,
        rating: 4.8,
        img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 6,
        name: "ريزوتو البحر",
        category: "pasta",
        tags: ["إيطالي","بحري"],
        desc: "أرز الريزوتو الكريمي مع الجمبري والحبار والزعفران العربي الفاخر.",
        details: ["مكونات: أرز، زعفران، جمبري", "السعرات: 720 سعرة"],
        price: 130,
        rating: 4.9,
        img: "https://images.unsplash.com/photo-1611270629569-8b357cb88da9?auto=format&fit=crop&w=600&q=80",
    },
    // more example entries
    {
        id:7,
        name:"بيتزا مارغريتا",
        category:"grills",
        tags:["إيطالي","بيتزا"],
        desc:"بيتزا كلاسيكية بجبنة الموتزاريلا وطماطم وصلصة بسلسة.",
        details:["مكونات: طماطم، جبنة موتزاريلا، ريحان","السعرات: 580 سعرة"],
        price:90,
        rating:4.5,
        img:"https://images.unsplash.com/photo-1548365328-871e24d700db?auto=format&fit=crop&w=600&q=80",
    },
    {
        id:8,
        name:"شوربة العدس",
        category:"salads",
        tags:["صحية","شوربة"],
        desc:"شوربة عدس ساخنة بالتوابل العربية التقليدية.",
        details:["مكونات: عدس، بصل، كمون","السعرات: 210 سعرة"],
        price:35,
        rating:4.3,
        img:"https://images.unsplash.com/photo-1589308078058-8b1de937ebfe?auto=format&fit=crop&w=600&q=80",
    },
    {
        id:9,
        name:"فلافل مقرمشة",
        category:"grills",
        tags:["عربي","مقبلات"],
        desc:"فلافل مقلية بالزيت النباتي تقدم مع طحينة وخبز طازج.",
        details:["مكونات: حمص، بقدونس، بهارات","السعرات: 320 سعرة"],
        price:25,
        rating:4.4,
        img:"https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=600&q=80",
    },
    {
        id:10,
        name:"كبسة دجاج",
        category:"grills",
        tags:["عربي","أرز"],
        desc:"كبسة عربية بالأرز الطويل مع قطع دجاج متبلة ومشوية.",
        details:["مكونات: أرز، دجاج، بهارات كبسة","السعرات: 680 سعرة"],
        price:120,
        rating:4.7,
        img:"https://images.unsplash.com/photo-1603077832675-1465bc8b6cf0?auto=format&fit=crop&w=600&q=80",
    },
    {
        id:11,
        name:"تاكو المكسيكي",
        category:"grills",
        tags:["مكسيكي","شارع"],
        desc:"تاكو بلحم مفروم وتوابل مكسيكية مع صوص خاص.",
        details:["مكونات: لحم، خبز تاكو، صوص","السعرات: 420 سعرة"],
        price:70,
        rating:4.5,
        img:"https://images.unsplash.com/photo-1600891964679-d3b84a24d614?auto=format&fit=crop&w=600&q=80",
    }
];

const filterBtns = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("menuSearch");
const cartCountEl = document.getElementById("cartCount");
let cartCount = 0;
let cartItems = [];

function renderMenu(items) {
    const grid = document.getElementById("menuGrid");
    if (!grid) return;
    grid.innerHTML = items.map(d => {
        const badge = d.badge ? `<div class="card-badge">${d.badge}</div>` : "";
        const tags = d.tags.map(t => `<span>${t}</span>`).join("");
        return `
        <div class="menu-card" data-category="${d.category}" data-id="${d.id}">
            ${badge}
            <div class="card-img-wrap">
                <img src="${d.img}" alt="${d.name}" loading="lazy">
                <div class="card-overlay">
                    <button class="btn-add"><i class="fas fa-plus"></i> أضف للسلة</button>
                </div>
            </div>
            <div class="card-body">
                <div class="card-tags">${tags}</div>
                <h3>${d.name}</h3>
                <p>${d.desc}</p>
                <div class="card-footer">
                    <div class="price">${d.price} <small>ج.م</small></div>
                    <div class="rating"><i class="fas fa-star"></i> ${d.rating}</div>
                </div>
            </div>
        </div>`;
    }).join("");
    attachCardEvents();
}

function attachCardEvents() {
    // after render, re-bind cards
    document.querySelectorAll(".btn-add").forEach(btn => {
        btn.addEventListener("click", function (e) {
            e.stopPropagation();
            cartCount++;
            cartCountEl.textContent = cartCount;
            const card = this.closest('.menu-card');
            const id = card.dataset.id;
            const item = menuData.find(m => m.id == id);
            const existing = cartItems.find(ci => ci.id == id);
            if (existing) {
                existing.qty++;
            } else {
                cartItems.push({ id: id, qty: 1, item });
            }
            updateCartDisplay();

            const original = this.innerHTML;
            this.innerHTML = '<i class="fas fa-check"></i> تمت الإضافة!';
            this.style.background = "linear-gradient(135deg,#1a8a5e,#2ecc71)";
            setTimeout(() => {
                this.innerHTML = original;
                this.style.background = "";
            }, 1800);
        });
    });
    // detail click
    document.querySelectorAll(".menu-card").forEach(card => {
        card.addEventListener("click", e => {
            if (e.target.closest(".btn-add")) return; // ignore add button
            const id = card.dataset.id;
            const item = menuData.find(m => m.id == id);
            if (item) showModal(item);
        });
    });
}

function filterAndSearch() {
    const activeFilter = document.querySelector(".filter-btn.active").dataset.filter;
    const term = searchInput.value.trim().toLowerCase();
    let result = menuData.filter(d => {
        const matchCat = activeFilter === "all" || d.category === activeFilter;
        const matchText = d.name.toLowerCase().includes(term);
        return matchCat && matchText;
    });
    renderMenu(result);
}

filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        filterAndSearch();
    });
});

if (searchInput) {
    searchInput.addEventListener("input", () => filterAndSearch());
}

// modal utility
const menuModal = document.getElementById("menuModal");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalDetails = document.getElementById("modalDetails");
const modalPrice = document.getElementById("modalPrice");
const modalAdd = document.getElementById("modalAdd");

// cart modal elements
const cartBtn = document.getElementById("cartBtn");
const cartModal = document.getElementById("cartModal");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

function showModal(item) {
    if (!menuModal) return;
    modalImg.src = item.img;
    modalImg.alt = item.name;
    modalTitle.textContent = item.name;
    modalDesc.textContent = item.desc;
    modalPrice.innerHTML = `${item.price} <small>ج.م</small>`;
    modalDetails.innerHTML = item.details.map(d => `<li>${d}</li>`).join("");
    menuModal.classList.add("open");
    modalAdd.onclick = () => {
        cartCount++;
        cartCountEl.textContent = cartCount;
        const existing = cartItems.find(ci => ci.id == item.id);
        if (existing) existing.qty++;
        else cartItems.push({id:item.id, qty:1, item});
        updateCartDisplay();
        menuModal.classList.remove("open");
    };
}

function closeModal() {
    if (menuModal) menuModal.classList.remove("open");
}

// modal close buttons
if (menuModal) {
    menuModal.querySelector(".modal-close").addEventListener("click", closeModal);
    menuModal.addEventListener("click", e => {
        if (e.target === menuModal) closeModal();
    });
}

// auth modal close and switches
if (loginModal) {
    loginModal.querySelector(".modal-close").addEventListener("click", closeAuthModals);
    loginModal.addEventListener("click", e => {
        if (e.target === loginModal) closeAuthModals();
    });
}
if (registerModal) {
    registerModal.querySelector(".modal-close").addEventListener("click", closeAuthModals);
    registerModal.addEventListener("click", e => {
        if (e.target === registerModal) closeAuthModals();
    });
}
if (loginBtn) {
    loginBtn.addEventListener("click", showLogin);
}

// API settings modal close handler
if (apiSettingsModal) {
    const apiCloseBtn = apiSettingsModal.querySelector(".modal-close");
    if (apiCloseBtn) {
        apiCloseBtn.addEventListener("click", () => {
            apiSettingsModal.classList.remove("open");
        });
    }
    apiSettingsModal.addEventListener("click", e => {
        if (e.target === apiSettingsModal) {
            apiSettingsModal.classList.remove("open");
        }
    });
}
// link to switch from login to register
const showRegisterLink = document.getElementById("showRegister");
if (showRegisterLink) {
    showRegisterLink.addEventListener("click", e => {
        e.preventDefault();
        closeAuthModals();
        showRegister();
    });
}

// login form
if (loginForm) {
    loginForm.addEventListener("submit", e => {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value.trim();
        const pass = document.getElementById("loginPass").value;
        const users = getUsers();
        const found = users.find(u => u.email === email && u.pass === pass);
        if (found) {
            setCurrentUser(found);
            closeAuthModals();
            alert("تم تسجيل الدخول بنجاح");
        } else {
            alert("بيانات غير صحيحة");
        }
    });
}
// register form
if (registerForm) {
    registerForm.addEventListener("submit", e => {
        e.preventDefault();
        const email = document.getElementById("regEmail").value.trim();
        const pass = document.getElementById("regPass").value;
        const users = getUsers();
        if (users.find(u => u.email === email)) {
            alert("هذا البريد مسجل بالفعل");
            return;
        }
        const newUser = { email, pass, role: "user" };
        users.push(newUser);
        saveUsers(users);
        setCurrentUser(newUser);
        closeAuthModals();
        alert("تم إنشاء الحساب وتسجيل الدخول");
    });
}

// cart-related helpers
function updateCartDisplay() {
    if (!cartItemsEl) return;
    cartItemsEl.innerHTML = cartItems.map(ci => {
        const total = ci.qty * ci.item.price;
        return `<div class="cart-item">
                    <span>${ci.item.name} x${ci.qty}</span>
                    <span>${total} ج.م</span>
                </div>`;
    }).join("");
    const sum = cartItems.reduce((acc,ci)=> acc + ci.qty*ci.item.price,0);
    cartTotalEl.textContent = sum;
    updateCartPreview();
}

function updateCartPreview() {
    const preview = document.getElementById('cartPreview');
    if (!preview) return;
    if (cartItems.length === 0) {
        preview.innerHTML = '<p>السلة فارغة</p>';
        return;
    }
    preview.innerHTML = cartItems.map(ci=>`<p>${ci.item.name} x${ci.qty}</p>`).join('');
}

// admin order rendering
function renderOrders() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const tbody = document.querySelector('#ordersTable tbody');
    if (!tbody) return;
    tbody.innerHTML = orders.map(o => {
        const products = o.items.map(i=>`${i.name} (x${i.qty})`).join(', ');
        return `<tr>
            <td>${o.user}</td>
            <td>${products}</td>
            <td>${o.total}</td>
            <td>${new Date(o.time).toLocaleString('ar-EG')}</td>
        </tr>`;
    }).join('');
}

function showCartModal() {
    if (!cartModal) return;
    updateCartDisplay();
    cartModal.classList.add("open");
}
function closeCartModal() {
    if (cartModal) cartModal.classList.remove("open");
}

if (cartBtn) {
    cartBtn.addEventListener("click", showCartModal);
    cartBtn.addEventListener("mouseenter", () => {
        const preview = document.getElementById('cartPreview');
        if (preview) preview.classList.remove('hidden');
    });
    cartBtn.addEventListener("mouseleave", () => {
        const preview = document.getElementById('cartPreview');
        if (preview) preview.classList.add('hidden');
    });
}
if (cartModal) {
    cartModal.querySelector(".modal-close").addEventListener("click", closeCartModal);
    cartModal.addEventListener("click", e => {
        if (e.target === cartModal) closeCartModal();
    });
}

if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        if (!currentUser) {
            alert('يرجى تسجيل الدخول أولاً لإتمام الطلب');
            closeCartModal();
            showLogin();
            return;
        }
        // save order
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const sum = cartItems.reduce((a,ci)=> a + ci.qty*ci.item.price,0);
        orders.push({
            user: currentUser.email,
            items: cartItems.map(ci=>({name:ci.item.name, qty:ci.qty, price:ci.item.price})),
            total: sum,
            time: new Date().toISOString()
        });
        localStorage.setItem('orders', JSON.stringify(orders));
        alert('شكراً لطلبك! سيتم التواصل قريبا.');
        cartItems = [];
        cartCount = 0;
        cartCountEl.textContent = 0;
        updateCartDisplay();
        closeCartModal();
        // if admin view open, refresh table
        renderOrders();
    });
}

// payment button
const payBtn = document.getElementById('payBtn');
if (payBtn) {
    payBtn.addEventListener('click', () => {
        if (cartItems.length === 0) {
            alert('السلة فارغة');
            return;
        }
        alert('تم توجيهك إلى صفحة الدفع (محاكاة)');
    });
}

// delivery modal handlers
const deliveryBtn = document.getElementById('deliveryBtn');
const deliveryModal = document.getElementById('deliveryModal');
const deliveryForm = document.getElementById('deliveryForm');

function showDelivery() {
    if (deliveryModal) deliveryModal.classList.add('open');
}
function closeDelivery() {
    if (deliveryModal) deliveryModal.classList.remove('open');
}
if (deliveryBtn) {
    deliveryBtn.addEventListener('click', showDelivery);
}
if (deliveryModal) {
    deliveryModal.querySelector('.modal-close').addEventListener('click', closeDelivery);
    deliveryModal.addEventListener('click', e => {
        if (e.target === deliveryModal) closeDelivery();
    });
}
if (deliveryForm) {
    deliveryForm.addEventListener('submit', e => {
        e.preventDefault();
        alert('تم تسجيل طلب التوصيل! سنتواصل معك قريباً.');
        deliveryForm.reset();
        closeDelivery();
    });
}

// load data from API
loadMenuFromApi();


/* ══════════════════════════════════════════════
   8. RESERVATION FORM VALIDATION
   ══════════════════════════════════════════════ */
const reserveForm = document.getElementById("reserveForm");
const formSuccess = document.getElementById("formSuccess");

function showError(input, msg) {
    const group = input.closest(".form-group");
    group.classList.add("has-error");
    group.querySelector(".error-msg").textContent = msg;
}

function clearError(input) {
    const group = input.closest(".form-group");
    group.classList.remove("has-error");
    group.querySelector(".error-msg").textContent = "";
}

function validateForm() {
    let valid = true;
    const nameInput = document.getElementById("name");
    const phoneInput = document.getElementById("phone");
    const dateInput = document.getElementById("date");
    const timeInput = document.getElementById("time");

    // Name
    if (nameInput.value.trim().length < 3) {
        showError(nameInput, "يرجى إدخال اسم صحيح (3 أحرف على الأقل)");
        valid = false;
    } else { clearError(nameInput); }

    // Phone  (Egyptian format)
    const phoneRegex = /^(01)[0-9]{9}$/;
    if (!phoneRegex.test(phoneInput.value.trim())) {
        showError(phoneInput, "يرجى إدخال رقم هاتف صحيح (01xxxxxxxxx)");
        valid = false;
    } else { clearError(phoneInput); }

    // Date — must not be in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosen = new Date(dateInput.value);
    if (!dateInput.value || chosen < today) {
        showError(dateInput, "يرجى اختيار تاريخ لاحق");
        valid = false;
    } else { clearError(dateInput); }

    // Time
    if (!timeInput.value) {
        showError(timeInput, "يرجى تحديد وقت الحجز");
        valid = false;
    } else { clearError(timeInput); }

    return valid;
}

if (reserveForm) {
    // Live validation on blur
    reserveForm.querySelectorAll("input").forEach(input => {
        input.addEventListener("blur", () => validateForm());
    });

    reserveForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        const btn = reserveForm.querySelector(".btn-submit");
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';

        // Simulate API call
        setTimeout(() => {
            btn.style.display = "none";
            formSuccess.classList.add("show");
            reserveForm.reset();
            formSuccess.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 1500);
    });
}

/* ══════════════════════════════════════════════
   9. TESTIMONIALS SLIDER (auto + dots)
   ══════════════════════════════════════════════ */
const testimonialsSlider = document.getElementById("testimonialsSlider");
const sliderDots = document.getElementById("sliderDots");

if (testimonialsSlider && window.innerWidth < 768) {
    const cards = Array.from(testimonialsSlider.querySelectorAll(".testimonial-card"));
    const dots = Array.from(sliderDots.querySelectorAll(".dot"));
    let current = 0;
    let autoTimer = null;

    function goTo(idx) {
        cards.forEach((c, i) => {
            c.style.display = i === idx ? "block" : "none";
        });
        dots.forEach((d, i) => d.classList.toggle("active", i === idx));
        current = idx;
    }

    function next() { goTo((current + 1) % cards.length); }

    // Init: hide all except first
    goTo(0);

    // Dots click
    dots.forEach((dot, i) => {
        dot.addEventListener("click", () => {
            clearInterval(autoTimer);
            goTo(i);
            autoTimer = setInterval(next, 4000);
        });
    });

    // Auto-play
    autoTimer = setInterval(next, 4000);
}

/* ══════════════════════════════════════════════
   10. SCROLL REVEAL
   ══════════════════════════════════════════════ */
// Add reveal class to target elements
const revealTargets = [
    ".band-item",
    ".menu-card",
    ".testimonial-card",
    ".section-header",
    ".specials-content",
    ".reserve-form",
    ".footer-brand",
    ".footer-links-col",
    ".footer-contact-col"
];

document.querySelectorAll(revealTargets.join(", ")).forEach((el, idx) => {
    el.classList.add("reveal");
    // Stagger siblings
    el.style.transitionDelay = `${(idx % 4) * 0.1}s`;
});

function revealOnScroll() {
    const reveals = document.querySelectorAll(".reveal:not(.visible)");
    const winH = window.innerHeight;
    reveals.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < winH - 80) {
            el.classList.add("visible");
        }
    });
}

// Initial call (for above-fold elements)
revealOnScroll();

/* ══════════════════════════════════════════════
   11. BACK TO TOP
   ══════════════════════════════════════════════ */
const backTopBtn = document.getElementById("backTop");

backTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ══════════════════════════════════════════════
   12. SMOOTH SCROLL — internal anchors
   ══════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        const target = document.querySelector(this.getAttribute("href"));
        if (!target) return;
        e.preventDefault();
        const offset = header.offsetHeight + 16;
        window.scrollTo({
            top: target.offsetTop - offset,
            behavior: "smooth"
        });
    });
});

/* ══════════════════════════════════════════════
   13. "ADD TO CART" micro-interaction
   ══════════════════════════════════════════════ */
document.querySelectorAll(".btn-add").forEach(btn => {
    btn.addEventListener("click", function () {
        const original = this.innerHTML;
        this.innerHTML = '<i class="fas fa-check"></i> تمت الإضافة!';
        this.style.background = "linear-gradient(135deg,#1a8a5e,#2ecc71)";
        setTimeout(() => {
            this.innerHTML = original;
            this.style.background = "";
        }, 1800);
    });
});

/* ══════════════════════════════════════════════
   14. HEADER PARALLAX  (subtle hero bg shift)
   ══════════════════════════════════════════════ */
const heroBg = document.querySelector(".hero-bg");
window.addEventListener("scroll", () => {
    if (!heroBg) return;
    const offset = window.scrollY;
    if (offset < window.innerHeight) {
        heroBg.style.transform = `translateY(${offset * 0.3}px)`;
    }
}, { passive: true });

/* ══════════════════════════════════════════════
   15. SET MIN DATE for reservation
   ══════════════════════════════════════════════ */
const dateInput = document.getElementById("date");
if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", today);
}

/* ══════════════════════════════════════════════
   16. DARK / LIGHT MODE TOGGLE
   ══════════════════════════════════════════════ */
const darkSwitch = document.getElementById("darkSwitch");
function setTheme(theme) {
    if (theme === "light") {
        document.body.classList.add("light-mode");
        darkSwitch.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        document.body.classList.remove("light-mode");
        darkSwitch.innerHTML = '<i class="fas fa-moon"></i>';
    }
    localStorage.setItem("theme", theme);
}

function initTheme() {
    const stored = localStorage.getItem("theme");
    if (stored) {
        setTheme(stored);
    } else {
        // respect system preference
        const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
        setTheme(prefersLight ? "light" : "dark");
    }
}

if (darkSwitch) {
    darkSwitch.addEventListener("click", () => {
        const isLight = document.body.classList.contains("light-mode");
        setTheme(isLight ? "dark" : "light");
    });
    initTheme();
}

/* ══════════════════════════════════════════════
   17. NEWSLETTER FORM
   ══════════════════════════════════════════════ */
const newsletterForm = document.getElementById("newsletterForm");
const newsletterEmail = document.getElementById("newsletterEmail");
const newsletterSuccess = document.getElementById("newsletterSuccess");

if (newsletterForm) {
    newsletterForm.addEventListener("submit", e => {
        e.preventDefault();
        const email = newsletterEmail.value.trim();
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!re.test(email)) {
            newsletterEmail.classList.add("has-error");
            return;
        }
        newsletterEmail.classList.remove("has-error");
        // simulate subscription
        newsletterSuccess.classList.add("show");
        newsletterForm.reset();
        setTimeout(() => {
            newsletterSuccess.classList.remove("show");
        }, 3000);
    });
}

console.log("%c✦ مذاق | تم تحميل الموقع بنجاح", "color:#d4a853;font-size:14px;font-weight:bold;");
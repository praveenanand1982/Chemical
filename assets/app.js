const state = {
  data: null,
  lang: "en",
};

const translations = {
  en: {
    navCatalog: "Catalog",
    navCategories: "Categories",
    navInquiry: "Inquiry Cart",
    navContact: "Contact",
    heroTitle: "Specialty & Laboratory Chemicals",
    heroBody:
      "Explore our data-driven catalog with MSDS and COA downloads, built for laboratories, R&D teams, and procurement workflows.",
    heroPrimary: "Browse Categories",
    heroSecondary: "Request a Quote",
    featuredTitle: "Featured Categories",
    servicesTitle: "Why Customers Choose Us",
    service1: "Batch-level documentation",
    service2: "Global logistics support",
    service3: "Regulatory compliance",
    service4: "Custom packaging",
    categoryProducts: "Products",
    addInquiry: "Add to Inquiry",
    inquiryTitle: "Inquiry Cart",
    inquiryEmpty: "Your inquiry cart is empty.",
    inquiryCTA: "Submit Inquiry",
    documentsTitle: "Documents",
    specsTitle: "Specifications",
    breadcrumbHome: "Home",
  },
  hi: {
    navCatalog: "कैटलॉग",
    navCategories: "श्रेणियाँ",
    navInquiry: "पूछताछ कार्ट",
    navContact: "संपर्क",
    heroTitle: "विशेष और प्रयोगशाला रसायन",
    heroBody:
      "MSDS और COA डाउनलोड के साथ डेटा‑संचालित कैटलॉग देखें, जो प्रयोगशालाओं और खरीद टीमों के लिए बनाया गया है।",
    heroPrimary: "श्रेणियाँ देखें",
    heroSecondary: "कोटेशन अनुरोध",
    featuredTitle: "विशेष श्रेणियाँ",
    servicesTitle: "ग्राहक हमें क्यों चुनते हैं",
    service1: "बैच‑स्तरीय दस्तावेज",
    service2: "वैश्विक लॉजिस्टिक्स सहायता",
    service3: "रेगुलेटरी कम्प्लायंस",
    service4: "कस्टम पैकेजिंग",
    categoryProducts: "उत्पाद",
    addInquiry: "पूछताछ में जोड़ें",
    inquiryTitle: "पूछताछ कार्ट",
    inquiryEmpty: "आपकी पूछताछ कार्ट खाली है।",
    inquiryCTA: "पूछताछ जमा करें",
    documentsTitle: "दस्तावेज़",
    specsTitle: "विशेषताएँ",
    breadcrumbHome: "होम",
  },
};

const getT = (key) => translations[state.lang][key] || key;

const setLang = (lang) => {
  state.lang = lang;
  localStorage.setItem("lang", lang);
};

const loadData = async () => {
  const response = await fetch("/data/catalog.json");
  state.data = await response.json();
};

const getCategoryBySlug = (slug) =>
  state.data.categories.find((cat) => cat.slug === slug);

const getProductBySku = (sku) =>
  state.data.products.find((product) => product.sku === sku);

const getTranslation = (item) => item.translations[state.lang] || item.translations.en;

const renderNav = () => {
  const nav = document.querySelector("[data-nav]");
  if (!nav) return;

  nav.innerHTML = `
    <a class="brand" href="/index.html">
      <span>LC</span>
      LobaChemie+ Starter
    </a>
    <div class="nav-links">
      <a href="/index.html#catalog">${getT("navCatalog")}</a>
      <a href="/index.html#categories">${getT("navCategories")}</a>
      <a href="/inquiry.html">${getT("navInquiry")}</a>
      <a href="/index.html#contact">${getT("navContact")}</a>
      <button type="button" data-lang-toggle>${state.lang === "en" ? "हिंदी" : "EN"}</button>
    </div>
  `;

  const toggle = nav.querySelector("[data-lang-toggle]");
  toggle.addEventListener("click", () => {
    setLang(state.lang === "en" ? "hi" : "en");
    location.reload();
  });
};

const getCart = () => JSON.parse(localStorage.getItem("inquiry") || "[]");

const setCart = (items) => localStorage.setItem("inquiry", JSON.stringify(items));

const addToCart = (item) => {
  const items = getCart();
  items.push(item);
  setCart(items);
};

const renderHome = () => {
  const heroTitle = document.querySelector("[data-hero-title]");
  const heroBody = document.querySelector("[data-hero-body]");
  const heroPrimary = document.querySelector("[data-hero-primary]");
  const heroSecondary = document.querySelector("[data-hero-secondary]");
  const featuredTitle = document.querySelector("[data-featured-title]");
  const servicesTitle = document.querySelector("[data-services-title]");

  if (heroTitle) heroTitle.textContent = getT("heroTitle");
  if (heroBody) heroBody.textContent = getT("heroBody");
  if (heroPrimary) heroPrimary.textContent = getT("heroPrimary");
  if (heroSecondary) heroSecondary.textContent = getT("heroSecondary");
  if (featuredTitle) featuredTitle.textContent = getT("featuredTitle");
  if (servicesTitle) servicesTitle.textContent = getT("servicesTitle");

  const categoryGrid = document.querySelector("[data-category-grid]");
  if (categoryGrid) {
    categoryGrid.innerHTML = state.data.categories
      .map((category) => {
        const t = getTranslation(category);
        return `
          <a class="card" href="/category.html?slug=${category.slug}">
            <div class="badge">${category.productCount}+ ${getT("categoryProducts")}</div>
            <h3>${t.name}</h3>
            <p>${t.description}</p>
          </a>
        `;
      })
      .join("");
  }

  const serviceGrid = document.querySelector("[data-service-grid]");
  if (serviceGrid) {
    const services = [
      getT("service1"),
      getT("service2"),
      getT("service3"),
      getT("service4"),
    ];
    serviceGrid.innerHTML = services
      .map(
        (item) => `
          <div class="card">
            <h3>${item}</h3>
            <p>Built-in workflows keep your team compliant and always audit-ready.</p>
          </div>
        `
      )
      .join("");
  }
};

const renderCategory = () => {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const category = getCategoryBySlug(slug);
  if (!category) return;

  const t = getTranslation(category);
  document.querySelector("[data-category-title]").textContent = t.name;
  document.querySelector("[data-category-description]").textContent = t.description;

  const list = document.querySelector("[data-product-list]");
  const products = state.data.products.filter((product) => product.categorySlug === slug);

  list.innerHTML = products
    .map((product) => {
      const pt = getTranslation(product);
      return `
        <div class="listing-item">
          <div class="badge">${product.sku}</div>
          <h4>${pt.name}</h4>
          <div class="meta">
            <span>CAS: ${product.casNo}</span>
            <span>Grade: ${product.grade}</span>
            <span>Pack: ${product.packaging}</span>
          </div>
          <a class="button" href="/product.html?sku=${product.sku}">View Details</a>
        </div>
      `;
    })
    .join("");
};

const renderProduct = () => {
  const params = new URLSearchParams(window.location.search);
  const sku = params.get("sku");
  const product = getProductBySku(sku);
  if (!product) return;

  const pt = getTranslation(product);
  document.querySelector("[data-product-name]").textContent = pt.name;
  document.querySelector("[data-product-description]").textContent = pt.description;
  document.querySelector("[data-product-usage]").textContent = pt.usage;

  const table = document.querySelector("[data-spec-table]");
  table.innerHTML = `
    <tr><td>SKU</td><td>${product.sku}</td></tr>
    <tr><td>CAS No</td><td>${product.casNo}</td></tr>
    <tr><td>Formula</td><td>${product.formula}</td></tr>
    <tr><td>Molecular Weight</td><td>${product.molecularWeight}</td></tr>
    <tr><td>Grade</td><td>${product.grade}</td></tr>
    <tr><td>Packaging</td><td>${product.packaging}</td></tr>
  `;

  const documentList = document.querySelector("[data-document-list]");
  documentList.innerHTML = product.documents
    .map(
      (doc) => `
        <li><a href="${doc.url}" target="_blank" rel="noreferrer">${doc.label}</a></li>
      `
    )
    .join("");

  const button = document.querySelector("[data-add-inquiry]");
  button.textContent = getT("addInquiry");
  button.addEventListener("click", () => {
    addToCart({
      sku: product.sku,
      name: pt.name,
      packaging: product.packaging,
    });
    button.textContent = "Added";
  });
};

const renderInquiry = () => {
  document.querySelector("[data-inquiry-title]").textContent = getT("inquiryTitle");
  document.querySelector("[data-inquiry-submit]").textContent = getT("inquiryCTA");

  const list = document.querySelector("[data-inquiry-list]");
  const items = getCart();
  if (items.length === 0) {
    list.innerHTML = `<p>${getT("inquiryEmpty")}</p>`;
    return;
  }

  list.innerHTML = items
    .map(
      (item, index) => `
        <div class="listing-item">
          <strong>${item.name}</strong>
          <div class="meta">
            <span>SKU: ${item.sku}</span>
            <span>Packaging: ${item.packaging}</span>
          </div>
          <button class="button" data-remove="${index}">Remove</button>
        </div>
      `
    )
    .join("");

  list.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.remove);
      const updated = getCart().filter((_, i) => i !== index);
      setCart(updated);
      renderInquiry();
    });
  });
};

const init = async () => {
  state.lang = localStorage.getItem("lang") || "en";
  await loadData();
  renderNav();

  const page = document.body.dataset.page;
  if (page === "home") renderHome();
  if (page === "category") renderCategory();
  if (page === "product") renderProduct();
  if (page === "inquiry") renderInquiry();
};

init();

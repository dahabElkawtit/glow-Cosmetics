/* Supabase-powered storefront. No browser storage is used; transient state stays in memory. */
var db = null;
var app = { user: null, profile: null, products: [], categories: [], brands: [], cart: [], favorites: [], passwordRecovery: false };
var root = window.GLOW_ROOT || ".";
var translations = {
  fr: {
    Shop: "Boutique", Cart: "Panier", "Order history": "Mes commandes", "Log in": "Connexion",
    "Sign up": "Inscription", "Log out": "Déconnexion", "Featured picks": "Nos favoris",
    "All products": "Tous les produits", "Shop by category": "Acheter par catégorie",
    "Best Sellers": "Meilleures ventes", "New arrivals": "Nouveautés", Promotions: "Promotions",
    Brands: "Nos marques", Reviews: "Avis clientes", Favorites: "Mes favoris", "Join our newsletter": "Inscrivez-vous à la newsletter",
    "Discover": "Découvrir", "Add to Cart": "Ajouter au panier", "Out of stock": "Épuisé",
    "Fast delivery": "Livraison rapide", "Cash on delivery": "Paiement à la livraison",
    "100% original products": "Produits 100 % originaux",
    "Soft color · Quiet care": "Beauté douce · Soins délicats",
    "Masks, serums, creams, and lipstick. Little luxuries, priced in MAD.": "Soins, maquillage et parfums choisis avec amour.",
    "Face masks": "Masques visage", Serums: "Sérums", Creams: "Crèmes", Lipsticks: "Rouges à lèvres",
    Browse: "Explorer", "Our favorites": "Nos favoris",
    "The edit": "La sélection", "Prices in MAD": "Prix en MAD", "Why Glow Cosmetics": "Pourquoi Glow Cosmetics",
    "Cash on delivery anywhere in Morocco. No card needed.": "Paiement à la livraison partout au Maroc.",
    "Our team validates your order and you follow its status online.": "Suivez votre commande à chaque étape.",
    "Soft textures and light scents picked for everyday care.": "Des textures douces pour vos soins quotidiens.",
    "Real support": "Un vrai accompagnement", Simple: "En toute simplicité", "How it works": "Comment ça marche",
    Choose: "Choisir", Order: "Commander", Receive: "Recevoir",
    "Pick your favorites and add them to the cart.": "Choisissez vos favoris et ajoutez-les au panier.",
    "Log in, enter your phone and address, and place the order.": "Connectez-vous, indiquez vos coordonnées et commandez.",
    "We validate it, deliver it, and you pay at your door.": "Nous confirmons et livrons votre commande.",
    "Not sure what suits your skin?": "Vous ne savez pas quoi choisir ?",
    "Send us a message and we will help you choose.": "Nous sommes là pour vous aider.",
    "Contact us": "Nous contacter", All: "Tous"
  },
  ar: {
    Shop: "المتجر", Cart: "السلة", "Order history": "طلباتي", "Log in": "تسجيل الدخول",
    "Sign up": "إنشاء حساب", "Log out": "تسجيل الخروج", "Featured picks": "اختياراتنا",
    "All products": "جميع المنتجات", "Shop by category": "تسوقي حسب الفئة",
    "Best Sellers": "الأكثر مبيعاً", "New arrivals": "وصل حديثاً", Promotions: "عروض",
    Brands: "علاماتنا", Reviews: "آراء العميلات", Favorites: "مفضلتي", "Join our newsletter": "اشتركي في نشرتنا",
    "Discover": "اكتشفي", "Add to Cart": "أضيفي إلى السلة", "Out of stock": "نفد المخزون",
    "Fast delivery": "توصيل سريع", "Cash on delivery": "الدفع عند الاستلام",
    "100% original products": "منتجات أصلية ١٠٠٪",
    "Soft color · Quiet care": "جمال ناعم · عناية لطيفة",
    "Masks, serums, creams, and lipstick. Little luxuries, priced in MAD.": "عناية ومكياج وعطور مختارة بعناية.",
    "Face masks": "أقنعة الوجه", Serums: "السيروم", Creams: "الكريمات", Lipsticks: "أحمر الشفاه",
    Browse: "تصفحي", "Our favorites": "اختياراتنا",
    "The edit": "تشكيلتنا", "Prices in MAD": "الأسعار بالدرهم", "Why Glow Cosmetics": "لماذا جلو",
    "Cash on delivery anywhere in Morocco. No card needed.": "الدفع عند الاستلام في جميع أنحاء المغرب.",
    "Our team validates your order and you follow its status online.": "تابعي حالة طلبك عبر الإنترنت.",
    "Soft textures and light scents picked for everyday care.": "تركيبات لطيفة لعنايتك اليومية.",
    "Real support": "دعم حقيقي", Simple: "بكل سهولة", "How it works": "كيف نعمل",
    Choose: "اختاري", Order: "اطلبي", Receive: "استلمي",
    "Pick your favorites and add them to the cart.": "اختاري منتجاتك المفضلة وأضيفيها إلى السلة.",
    "Log in, enter your phone and address, and place the order.": "سجلي الدخول وأدخلي عنوانك لتأكيد الطلب.",
    "We validate it, deliver it, and you pay at your door.": "نؤكد الطلب ونسلمه إليك مع الدفع عند الاستلام.",
    "Not sure what suits your skin?": "لست متأكدة مما يناسب بشرتك؟",
    "Send us a message and we will help you choose.": "نحن هنا لمساعدتك في الاختيار.",
    "Contact us": "تواصلي معنا", All: "الكل", "New arrivals": "وصل حديثاً",
    "Join our newsletter": "اشتركي في نشرتنا"
  },
  en: {
    "Mon compte": "My account", "Mes favoris": "My favorites", "Retirer des favoris": "Remove from favorites",
    "Commandes :": "Orders:", "Déconnexion": "Log out", "Aucun produit disponible pour le moment.": "No products available yet.",
    "Votre panier est vide": "Your cart is empty", "Découvrir les produits": "Browse products", "Commander": "Checkout",
    "Votre commande": "Your order", "Merci pour votre commande !": "Thank you for your order!",
    "Paiement à la livraison": "Cash on delivery", "Aucune commande.": "No orders yet.",
    "Nom": "Name", "E-mail": "Email", "Téléphone": "Phone", "Message": "Message", "Envoyer": "Send",
    "Créer un compte": "Create an account", "Connexion": "Log in", "Adresse e-mail": "Email address",
    "Mot de passe": "Password", "Confirmer le mot de passe": "Confirm password",
    "Recevoir le code de vérification": "Send verification code", "Déjà inscrite ?": "Already registered?",
    "Vérifiez votre e-mail": "Verify your email", "Saisissez le code à 6 chiffres envoyé à votre adresse.": "Enter the 6-digit code sent to your email.",
    "Force : faible": "Strength: weak", "Choisir": "Choose", "Commander": "Order", "Recevoir": "Receive",
    "Tous": "All", "Promotions": "Promotions", "Explorer": "Browse", "La sélection": "The edit",
    "Aucun avis": "No reviews yet", Favorites: "Favorites"
  },
  plainAr: {
    "Mon compte": "حسابي", "Mes favoris": "مفضلتي", "Retirer des favoris": "إزالة من المفضلة",
    "Commandes :": "الطلبات:", "Déconnexion": "تسجيل الخروج", "Aucun produit disponible pour le moment.": "لا توجد منتجات متاحة حالياً.",
    "Votre panier est vide": "سلتك فارغة", "Découvrir les produits": "اكتشفي المنتجات", "Commander": "إتمام الطلب",
    "Votre commande": "طلبك", "Merci pour votre commande !": "شكراً لطلبك!",
    "Paiement à la livraison": "الدفع عند الاستلام", "Aucune commande.": "لا توجد طلبات بعد.",
    "Nom": "الاسم", "E-mail": "البريد الإلكتروني", "Téléphone": "الهاتف", "Message": "الرسالة", "Envoyer": "إرسال",
    "Créer un compte": "إنشاء حساب", "Connexion": "تسجيل الدخول", "Adresse e-mail": "البريد الإلكتروني",
    "Mot de passe": "كلمة المرور", "Confirmer le mot de passe": "تأكيد كلمة المرور",
    "Recevoir le code de vérification": "إرسال رمز التحقق", "Déjà inscrite ?": "لديك حساب؟",
    "Vérifiez votre e-mail": "تحققي من بريدك الإلكتروني", "Saisissez le code à 6 chiffres envoyé à votre adresse.": "أدخلي الرمز المكون من ٦ أرقام المرسل إلى بريدك.",
    "Force : faible": "قوة كلمة المرور: ضعيفة", "Choisir": "اختاري", "Recevoir": "استلمي",
    "Tous": "الكل", "Promotions": "العروض", "Explorer": "تصفحي", "La sélection": "تشكيلتنا",
    "Votre sélection": "اختياراتك", "Mes favoris": "مفضلتي", "Votre liste est vide": "قائمتك فارغة",
    "Ajoutez un produit à vos favoris depuis la boutique.": "أضيفي المنتجات إلى مفضلتك من المتجر.",
    "Découvrir": "اكتشفي"
  }
};

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function path(file) { return root.replace(/\/$/, "") + "/" + file; }
function money(value) { return Number(value || 0).toLocaleString("fr-MA") + " MAD"; }
function replyHref(item) {
  var recipient = String(item.email || "").trim();
  var subject = "Réponse à votre message - Glow Cosmetics";
  var body = "Bonjour " + (item.name || "") + ",\n\nMerci d’avoir contacté Glow Cosmetics.\n\n\n--- Votre message ---\n" + (item.message || "") + "\n\nCordialement,\nGlow Cosmetics";
  return "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(recipient) +
    "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}
function localDateTime(value) {
  if (!value) return "";
  var date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function message(text, target) {
  var node = target || document.getElementById("form-error");
  if (node) { node.textContent = text; node.classList.remove("is-hidden"); }
  else window.alert(text);
}
function tr(text) { return (translations[app.profile && app.profile.langue || "fr"] || {})[text] || text; }
function translatePage() {
  var lang = app.profile && app.profile.langue || "fr";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.body.dataset.theme = app.profile && app.profile.theme || "day";
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var key = el.dataset.i18n;
    el.textContent = tr(key);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
    el.setAttribute("aria-label", tr(el.dataset.i18nAria));
  });
  var plain = lang === "ar" ? translations.plainAr : translations.en;
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    var text = walker.currentNode;
    var parent = text.parentElement;
    if (!parent || parent.closest("[data-i18n]") || /^(SCRIPT|STYLE)$/.test(parent.tagName)) continue;
    if (text.__glowSourceText === undefined) text.__glowSourceText = text.nodeValue;
    var source = text.__glowSourceText.trim();
    if (!source) continue;
    var translated = (lang === "fr" ? null : plain[source]);
    if (translated) {
      var leading = text.__glowSourceText.match(/^\s*/)[0];
      var trailing = text.__glowSourceText.match(/\s*$/)[0];
      text.nodeValue = leading + translated + trailing;
    } else if (lang === "fr") text.nodeValue = text.__glowSourceText;
  }
  var theme = document.getElementById("theme-toggle");
  if (theme) theme.textContent = document.body.dataset.theme === "night" ? "☀" : "☾";
  var adminTheme = document.getElementById("admin-theme-toggle");
  if (adminTheme) {
    var nextTheme = document.body.dataset.theme === "night" ? "day" : "night";
    adminTheme.innerHTML = '<span aria-hidden="true">' + (nextTheme === "night" ? "☾" : "☀") + '</span><span>' + (nextTheme === "night" ? "Mode nuit" : "Mode jour") + '</span>';
    adminTheme.setAttribute("aria-label", "Passer en " + (nextTheme === "night" ? "mode nuit" : "mode jour"));
    adminTheme.title = adminTheme.getAttribute("aria-label");
  }
  var language = document.getElementById("language-toggle");
  if (language) language.textContent = { ar: "🇲🇦 AR", fr: "🇫🇷 FR", en: "🇬🇧 EN" }[lang];
}
function setToast(text) {
  var toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div"); toast.id = "toast"; toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = text; toast.classList.add("is-on");
  clearTimeout(setToast.timer);
  setToast.timer = setTimeout(function () { toast.classList.remove("is-on"); }, 2600);
}
function requireLogin(pendingProductId) {
  if (app.user) return true;
  var current = document.body.dataset.page;
  var destination = current === "cart" || current === "checkout" || current === "orders" ? current + ".html" : "index.html";
  var query = "login.html?next=" + encodeURIComponent(destination);
  if (pendingProductId) query += "&pending=" + encodeURIComponent(pendingProductId);
  window.location.href = path(query);
  return false;
}
function nextPage() {
  var next = new URLSearchParams(window.location.search).get("next");
  var page = ["index.html", "cart.html", "checkout.html", "profile.html", "orders.html"].indexOf(next) !== -1 ? next : "profile.html";
  var pending = new URLSearchParams(window.location.search).get("pending");
  if (page === "index.html" && pending) return "index.html?pending=" + encodeURIComponent(pending);
  return page;
}
function profileName() { return app.profile && app.profile.full_name || app.user && app.user.email || ""; }
async function loadOrCreateProfile(userId) {
  var profile = await db.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (profile.error) return profile;
  if (profile.data) return profile;

  var ensured = await db.rpc("ensure_my_profile");
  if (ensured.error) return { data: null, error: ensured.error };

  profile = await db.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (profile.error) return profile;
  if (!profile.data) return { data: null, error: new Error("Le profil n’a pas été créé. Vérifiez la fonction ensure_my_profile dans Supabase.") };
  return profile;
}
function imageUrl(product) { return product.image_url || ""; }
function productImages(product) {
  var urls = Array.isArray(product.image_urls) ? product.image_urls.filter(Boolean) : [];
  if (!urls.length && product.image_url) urls.push(product.image_url);
  return urls;
}
function categoryName(product) {
  var category = app.categories.find(function (c) { return c.id === product.category_id; }) || product.category;
  return category ? categoryText(category) : "";
}
function categoryText(category) {
  var language = app.profile && app.profile.langue || "fr";
  return category["name_" + language] || category.name || "";
}
function productText(product, key) {
  var lang = app.profile && app.profile.langue || "fr";
  var localized = product[key + "_" + lang];
  return localized || product[key] || "";
}
function isPromo(product) {
  return Number(product.promo_price) > 0 && Number(product.promo_price) < Number(product.price) &&
    (!product.promo_ends_at || new Date(product.promo_ends_at).getTime() > Date.now());
}
function currentPrice(product) { return Number(isPromo(product) ? product.promo_price : product.price); }

function header() {
  var holder = document.getElementById("site-header");
  if (!holder) return;
  var links = '<a href="' + path("index.html#shop") + '" data-i18n="Shop">Boutique</a>';
  if (app.user) {
    links += '<a href="' + path("cart.html") + '" data-i18n="Cart">Panier</a><a href="' + path("favorites.html") + '" data-i18n="Favorites">Mes favoris</a><a href="' + path("orders.html") + '" data-i18n="Order history">Mes commandes</a><a href="' + path("profile.html") + '">' + esc(profileName().split(" ")[0]) + '</a>';
    if (app.profile && app.profile.role === "admin") links += '<a href="' + path("admin/index.html") + '">Admin</a>';
    links += '<button id="logout-btn" class="nav-button" type="button" data-i18n="Log out">Déconnexion</button>';
  } else {
    links += '<a href="' + path("cart.html") + '" data-i18n="Cart">Panier</a><a href="' + path("login.html") + '" data-i18n="Log in">Connexion</a><a href="' + path("signup.html") + '" data-i18n="Sign up">Inscription</a>';
  }
  holder.innerHTML = '<header class="site-header"><a class="logo" href="' + path("index.html") + '">Glow <em>Cosmetics</em></a><button id="menu-toggle" class="menu-toggle" type="button" aria-label="Ouvrir le menu" aria-expanded="false">☰</button><nav id="site-nav" class="site-nav">' + links + '</nav><div class="nav-controls">' +
    '<a class="nav-cart" href="' + path("cart.html") + '" aria-label="Panier">🛍</a><button type="button" id="theme-toggle" class="round-control" aria-label="Changer le thème">☾</button>' +
    '<div class="language-wrap"><button type="button" id="language-toggle" class="round-control">🇫🇷 FR</button><div class="language-menu is-hidden" id="language-menu">' +
    '<button data-lang="ar" type="button">العربية</button><button data-lang="fr" type="button">Français</button><button data-lang="en" type="button">English</button></div></div></div></header>';
  holder.insertAdjacentHTML("beforeend", '<a class="float-cart" href="' + path("cart.html") + '" aria-label="Ouvrir le panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6"/><circle cx="10" cy="20" r="1.25"/><circle cx="18" cy="20" r="1.25"/></svg><span class="float-count" id="float-cart-count" aria-live="polite">0</span></a>');
  translatePage();
  var menuToggle = document.getElementById("menu-toggle");
  if (menuToggle) menuToggle.addEventListener("click", function () {
    var nav = document.getElementById("site-nav"), open = nav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  var logout = document.getElementById("logout-btn");
  if (logout) logout.addEventListener("click", async function () {
    var result = await db.auth.signOut();
    if (result.error) return message(result.error.message);
    app.user = null; app.profile = null; app.favorites = []; app.cart = [];
    window.location.href = path("index.html");
  });
  document.getElementById("theme-toggle").addEventListener("click", savePreference);
  document.getElementById("language-toggle").addEventListener("click", function () {
    document.getElementById("language-menu").classList.toggle("is-hidden");
  });
  document.getElementById("language-menu").addEventListener("click", function (event) {
    var lang = event.target.dataset.lang;
    if (lang) savePreference(null, lang);
  });
}
async function updateCartBadge() {
  var badge = document.getElementById("float-cart-count");
  if (!badge) return;
  if (!app.user) {
    badge.textContent = "0";
    return;
  }
  var result = await db.from("cart").select("quantity").eq("user_id", app.user.id);
  if (result.error) return message("Impossible de mettre à jour le compteur du panier : " + result.error.message);
  var count = (result.data || []).reduce(function (sum, row) { return sum + Number(row.quantity || 0); }, 0);
  badge.textContent = count > 99 ? "99+" : String(count);
  badge.setAttribute("aria-label", count + (count > 1 ? " articles dans le panier" : " article dans le panier"));
}
async function savePreference(theme, langue) {
  var values = {};
  if (!app.profile) app.profile = { theme: "day", langue: "fr" };
  if (theme) values.theme = app.profile.theme === "night" ? "day" : "night";
  if (langue) values.langue = langue;
  if (app.user) {
    var result = await db.from("profiles").update(values).eq("id", app.user.id);
    if (result.error) return message("Impossible d’enregistrer votre préférence : " + result.error.message);
  }
  Object.assign(app.profile, values); translatePage(); header();
  if (document.body.dataset.page === "home") await loadHome();
}
function footer() {
  var el = document.getElementById("site-footer");
  if (el) el.innerHTML = '<footer class="site-footer"><div><strong>Glow Cosmetics</strong><p>Des essentiels beauté choisis avec soin.</p><p>Livraison rapide · Paiement à la livraison · Produits 100 % originaux</p></div><form id="newsletter-form" class="form footer-form"><h3 data-i18n="Join our newsletter">Inscrivez-vous à la newsletter</h3><p>-10 % sur votre première commande</p><label>E-mail<input name="email" type="email" required autocomplete="email"></label><button class="btn btn-small" type="submit">Recevoir mon code</button><p class="form-error is-hidden" id="newsletter-error"></p></form><form id="contact-form" class="form footer-form"><h3>Nous contacter</h3><label>Nom<input name="name" required minlength="2"></label><label>E-mail<input name="email" type="email" required></label><label>Téléphone<input name="phone" type="tel"></label><label>Message<textarea name="message" rows="3" required minlength="10"></textarea></label><p class="form-error is-hidden" id="contact-error"></p><button class="btn btn-small" type="submit">Envoyer</button></form></footer>';
  translatePage();
  var form = document.getElementById("newsletter-form");
  if (form) form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var result = await db.from("newsletter").insert({ email: form.elements.email.value.trim().toLowerCase() });
    if (result.error) return message(result.error.code === "23505" ? "Cette adresse est déjà inscrite." : "Inscription impossible : " + result.error.message, document.getElementById("newsletter-error"));
    setToast("Merci ! Votre inscription à la newsletter est enregistrée."); form.reset();
  });
  var contact = document.getElementById("contact-form");
  if (contact) {
    if (app.user && app.profile) {
      contact.elements.name.value = app.profile.full_name || "";
      contact.elements.email.value = app.user.email || "";
    }
    contact.addEventListener("submit", async function (event) {
      event.preventDefault();
      var sent = await db.from("messages").insert({
        user_id: app.user ? app.user.id : null,
        name: contact.elements.name.value.trim(),
        email: contact.elements.email.value.trim().toLowerCase(),
        phone: contact.elements.phone.value.trim(),
        message: contact.elements.message.value.trim()
      });
      if (sent.error) return message("Envoi du message impossible : " + sent.error.message, document.getElementById("contact-error"));
      contact.reset(); setToast("Votre message a bien été envoyé.");
    });
  }
}
function mountChrome() { header(); footer(); }

function card(product) {
  var sale = isPromo(product);
  var category = categoryName(product);
  var productName = productText(product, "name"), description = productText(product, "description");
  var stockBadge = product.stock < 1 ? '<span class="tag tag-sold">Épuisé</span>' : product.stock < 5 ? '<span class="tag tag-stock">Plus que ' + product.stock + '</span>' : '';
  var fallback = '<div class="image-placeholder" data-category="' + esc(category) + '"><span>GLOW</span><b>' + esc(category.charAt(0).toUpperCase() || "G") + '</b></div>';
  var photos = productImages(product);
  var price = sale
    ? '<span class="price-box"><del class="price-old">' + money(product.price) + '</del><strong class="price-promo">' + money(product.promo_price) + '</strong></span>'
    : '<strong>' + money(product.price) + '</strong>';
  return '<article class="product-card reveal ' + (sale ? "is-promo " : "") + (product.stock < 1 ? "is-sold" : "") + '"><div class="product-photo">' + (sale ? '<span class="tag tag-promo">-' + Math.round(100 - product.promo_price * 100 / product.price) + '%</span>' : '') + stockBadge +
    (photos.length ? '<img loading="lazy" src="' + esc(photos[0]) + '" alt="' + esc(productName) + '">' : fallback) +
    '<button type="button" class="favorite-toggle ' + (app.favorites.indexOf(product.id) !== -1 ? "is-favorite" : "") + '" data-favorite="' + product.id + '" aria-label="Ajouter aux favoris">♥</button></div><div class="product-info"><small>' + esc(category) + '</small><h3>' + esc(productName) + '</h3><p>' + esc(description) + '</p><div class="product-row">' + price + '<button class="btn btn-small" type="button" data-add="' + product.id + '" data-i18n="Add to Cart" ' + (product.stock < 1 ? "disabled" : "") + '>Ajouter au panier</button></div><button class="product-details-link" type="button" data-product-details="' + esc(product.id) + '">Détails & avis <span aria-hidden="true">→</span></button></div></article>';
}
function productGalleryMarkup(name, photos) {
  if (!photos.length) return '<div class="image-placeholder"><span>GLOW</span><b>' + esc(name.charAt(0).toUpperCase()) + '</b></div>';
  return '<div class="product-gallery"><div class="product-gallery-track" tabindex="0" role="region" aria-label="Photos de ' + esc(name) + '">' +
    photos.map(function (url, index) {
      return '<div class="product-gallery-slide"><img src="' + esc(url) + '" alt="' + esc(name) + ' — photo ' + (index + 1) + '" ' + (index ? 'loading="lazy"' : '') + '></div>';
    }).join("") + '</div>' +
    (photos.length > 1 ? '<div class="product-gallery-controls"><button type="button" class="gallery-arrow" data-gallery-nav="-1" aria-label="Photo précédente">‹</button><div class="product-gallery-dots">' +
      photos.map(function (_, index) { return '<button type="button" class="gallery-dot' + (index ? "" : " is-active") + '" data-gallery-index="' + index + '" aria-label="Voir la photo ' + (index + 1) + '" aria-pressed="' + (!index) + '"></button>'; }).join("") +
      '</div><button type="button" class="gallery-arrow" data-gallery-nav="1" aria-label="Photo suivante">›</button></div>' : "") + '</div>';
}
async function showProductDetails(productId, trigger) {
  var product = app.products.find(function (item) { return item.id === productId; });
  if (!product) return;
  var dialog = document.getElementById("product-details-dialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "product-details-dialog";
    dialog.className = "product-dialog";
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
      var navigation = event.target.closest("[data-gallery-nav]");
      var track = dialog.querySelector(".product-gallery-track");
      if (navigation && track) {
        var slides = track.querySelectorAll(".product-gallery-slide");
        var current = Math.round(track.scrollLeft / track.clientWidth);
        var next = Math.max(0, Math.min(slides.length - 1, current + Number(navigation.dataset.galleryNav)));
        slides[next].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
      }
      var dot = event.target.closest("[data-gallery-index]");
      if (dot && track) {
        var target = track.querySelectorAll(".product-gallery-slide")[Number(dot.dataset.galleryIndex)];
        if (target) target.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
      }
    });
    dialog.addEventListener("close", function () {
      if (dialog.returnFocus && dialog.returnFocus.isConnected) dialog.returnFocus.focus();
    });
    document.body.appendChild(dialog);
  }
  var name = productText(product, "name");
  var description = productText(product, "description");
  var brand = product.brand && (product.brand["name_" + (app.profile && app.profile.langue || "fr")] || product.brand.name) || "";
  var photos = productImages(product);
  showProductDetails.requestId = (showProductDetails.requestId || 0) + 1;
  var requestId = String(showProductDetails.requestId);
  dialog.dataset.requestId = requestId;
  dialog.setAttribute("aria-labelledby", "product-dialog-title");
  dialog.returnFocus = trigger;
  dialog.innerHTML = '<button class="product-dialog-close" type="button" aria-label="Fermer">×</button><div class="product-dialog-layout"><div class="product-dialog-image">' +
    productGalleryMarkup(name, photos) +
    '</div><div class="product-dialog-content"><p class="eyebrow">' + esc(categoryName(product)) + (brand ? ' · ' + esc(brand) : '') + '</p><h2 id="product-dialog-title">' + esc(name) + '</h2><p class="product-dialog-description">' + esc(description) + '</p><div class="product-dialog-price">' + money(currentPrice(product)) + '</div><p class="product-dialog-stock">' + (product.stock > 0 ? 'En stock · maximum 2 par commande' : 'Épuisé') + '</p><section class="product-dialog-reviews" aria-labelledby="product-dialog-reviews-title"><h3 id="product-dialog-reviews-title">Avis clients</h3><p class="review-loading">Chargement des avis…</p></section><button class="btn product-dialog-add" type="button" data-dialog-add="' + esc(product.id) + '" ' + (product.stock < 1 ? "disabled" : "") + '>Ajouter au panier</button></div></div>';
  dialog.querySelector(".product-dialog-close").addEventListener("click", function () { dialog.close(); });
  var galleryTrack = dialog.querySelector(".product-gallery-track");
  if (galleryTrack && photos.length > 1) {
    galleryTrack.onscroll = function () {
      var activeIndex = Math.round(galleryTrack.scrollLeft / galleryTrack.clientWidth);
      dialog.querySelectorAll(".gallery-dot").forEach(function (button, index) {
        var active = index === activeIndex;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });
    };
  }
  dialog.querySelector("[data-dialog-add]").addEventListener("click", async function (event) {
    var button = event.currentTarget;
    button.disabled = true;
    button.textContent = "Ajout en cours…";
    try {
      await addToCart(product.id);
    } finally {
      if (button.isConnected) {
        button.disabled = product.stock < 1;
        button.textContent = "Ajouter au panier";
      }
    }
  });
  if (!dialog.open) dialog.showModal();
  var reviews = await db.from("reviews").select("rating,comment,display_name,created_at").eq("product_id", product.id).eq("is_approved", true).order("created_at", { ascending: false }).limit(30);
  if (!dialog.open || dialog.dataset.requestId !== requestId) return;
  var reviewSection = dialog.querySelector(".product-dialog-reviews");
  if (reviews.error) {
    reviewSection.innerHTML = '<h3 id="product-dialog-reviews-title">Avis clients</h3><p class="review-error">Impossible de charger les avis pour le moment.</p>';
    return message("Chargement des avis impossible : " + reviews.error.message);
  }
  var rows = reviews.data || [];
  if (!rows.length) {
    reviewSection.innerHTML = '<h3 id="product-dialog-reviews-title">Avis clients</h3><p class="review-empty">Pas encore d’avis pour ce produit. Soyez la première cliente à partager votre expérience après votre achat.</p>';
    return;
  }
  var average = rows.reduce(function (sum, review) { return sum + Number(review.rating); }, 0) / rows.length;
  reviewSection.innerHTML = '<h3 id="product-dialog-reviews-title">Avis clients</h3><div class="review-summary"><strong>' + average.toFixed(1) + '</strong><span class="review-stars" aria-label="' + average.toFixed(1) + ' sur 5 étoiles">' + "★".repeat(Math.round(average)) + "☆".repeat(5 - Math.round(average)) + '</span><small>' + rows.length + ' avis</small></div><div class="product-review-list">' +
    rows.map(function (review) {
      var rating = Math.min(5, Math.max(1, Number(review.rating) || 0));
      return '<article class="product-review"><div class="product-review-heading"><strong>' + esc(review.display_name || "Cliente Glow") + '</strong><span class="review-stars" aria-label="' + rating + ' sur 5 étoiles">' + "★".repeat(rating) + "☆".repeat(5 - rating) + '</span></div><p>' + esc(review.comment || "") + '</p><time datetime="' + esc(review.created_at) + '">' + new Date(review.created_at).toLocaleDateString("fr-FR") + '</time></article>';
    }).join("") + '</div>';
}
function observeReveals() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); }); return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal, .band, .catalog, .highlights, .steps, .cta-banner").forEach(function (el) {
    if (!el.classList.contains("reveal")) el.classList.add("reveal");
    observer.observe(el);
  });
}
async function loadCatalog() {
  var result = await db.from("products").select("*, category:categories(name,slug), brand:brands(name)").eq("is_active", true).order("created_at", { ascending: false });
  if (result.error) throw result.error;
  app.products = result.data || [];
  var cats = await db.from("categories").select("*").order("sort_order");
  if (cats.error) throw cats.error;
  app.categories = cats.data || [];
  var brands = await db.from("brands").select("*").order("name");
  if (brands.error) throw brands.error;
  app.brands = brands.data || [];
  if (app.user) {
    var favorites = await db.from("favorites").select("product_id").eq("user_id", app.user.id);
    if (favorites.error) throw favorites.error;
    app.favorites = (favorites.data || []).map(function (row) { return row.product_id; });
  }
}
async function loadHome() {
  try { await loadCatalog(); } catch (error) { return message("Impossible de charger le catalogue Supabase : " + error.message); }
  var categories = document.getElementById("category-grid");
  if (categories) categories.innerHTML = app.categories.map(function (c) {
    return '<a class="category-tile reveal" href="#shop" data-category="' + esc(c.id) + '"><strong>' + esc(categoryText(c)) + '</strong><span>Découvrir</span></a>';
  }).join("");
  function renderGrid(id, products) {
    var target = document.getElementById(id);
    if (target) target.innerHTML = products.length ? products.map(card).join("") : '<p class="empty">Aucun produit disponible pour le moment.</p>';
  }
  var active = app.products.filter(function (p) { return Number(p.stock) > 0; });
  renderGrid("product-grid", app.products);
  renderGrid("featured-grid", active.filter(function (p) { return p.is_best_seller; }).slice(0, 4));
  renderGrid("new-grid", active.slice(0, 4));
  renderGrid("promo-grid", active.filter(isPromo));
  var brandGrid = document.getElementById("brand-grid");
  if (brandGrid) brandGrid.innerHTML = app.brands.map(function (b) {
    var lang = app.profile && app.profile.langue || "fr";
    return '<span class="brand-pill">' + esc(b["name_" + lang] || b.name) + '</span>';
  }).join("");
  var reviewBox = document.getElementById("review-grid");
  if (reviewBox) {
    var reviews = await db.from("reviews").select("rating, comment, display_name").eq("is_approved", true).order("created_at", { ascending: false }).limit(6);
    if (reviews.error) return message("Chargement des avis impossible : " + reviews.error.message);
    reviewBox.innerHTML = (reviews.data || []).map(function (r) {
      return '<article class="review-card"><strong>' + "★".repeat(r.rating) + "☆".repeat(5 - r.rating) + '</strong><p>' + esc(r.comment || "") + '</p><small>' + esc(r.display_name || "Cliente Glow") + '</small></article>';
    }).join("") || '<p class="muted">Aucun avis approuvé pour le moment. Les avis de démonstration sont dans supabase/seed.sql et nécessitent un compte cliente test.</p>';
  }
  var filters = document.getElementById("filters");
  if (filters) filters.innerHTML = '<button type="button" class="chip is-on" data-filter="all">' + esc(tr("All")) + '</button><button type="button" class="chip chip-promo" data-filter="promo">' + esc(tr("Promotions")) + '</button>' +
    app.categories.map(function (category) { return '<button type="button" class="chip" data-filter="' + esc(category.slug) + '">' + esc(categoryText(category)) + '</button>'; }).join("");
  var activeFilter = "all";
  var searchQuery = "";
  function applyCatalogFilters() {
    var query = searchQuery.trim().toLowerCase();
    renderGrid("product-grid", app.products.filter(function (p) {
      var matchesFilter = activeFilter === "all" || activeFilter === "promo" && isPromo(p) || p.category && p.category.slug === activeFilter;
      var searchable = [productText(p, "name"), productText(p, "description"), categoryName(p)].join(" ").toLowerCase();
      return matchesFilter && (!query || searchable.indexOf(query) !== -1);
    }));
  }
  if (filters) filters.onclick = function (event) {
    var button = event.target.closest("[data-filter]");
    if (!button) return;
    filters.querySelectorAll(".chip").forEach(function (chip) { chip.classList.toggle("is-on", chip === button); });
    activeFilter = button.dataset.filter;
    applyCatalogFilters();
  };
  var search = document.getElementById("catalog-search");
  if (search) search.addEventListener("input", function () {
    searchQuery = search.value;
    applyCatalogFilters();
  });
  document.querySelector("main").onclick = async function (event) {
    var category = event.target.closest("[data-category]");
    if (category) {
      var selected = app.categories.find(function (c) { return c.id === category.dataset.category; });
      if (selected) {
        activeFilter = selected.slug;
        document.querySelectorAll("[data-filter]").forEach(function (el) { el.classList.toggle("is-on", el.dataset.filter === selected.slug); });
        applyCatalogFilters();
      }
    }
    var add = event.target.closest("[data-add]");
    if (add) await addToCart(add.dataset.add);
    var favorite = event.target.closest("[data-favorite]");
    if (favorite) await toggleFavorite(favorite.dataset.favorite);
    var details = event.target.closest("[data-product-details]");
    if (details) await showProductDetails(details.dataset.productDetails, details);
  };
  var countdown = document.getElementById("promo-countdown");
  if (countdown) {
    function tick() {
      var promoEnds = active.filter(isPromo).map(function (p) { return p.promo_ends_at && new Date(p.promo_ends_at).getTime(); }).filter(function (date) { return date && date > Date.now(); }).sort(function (a, b) { return a - b; })[0];
      var left = promoEnds ? Math.floor((promoEnds - Date.now()) / 1000) : 86400 - Math.floor(Date.now() / 1000) % 86400;
      countdown.textContent = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map(function (n) { return String(n).padStart(2, "0"); }).join(":");
    }
    tick();     if (loadHome.timer) window.clearInterval(loadHome.timer);
    loadHome.timer = window.setInterval(tick, 1000);
  }
  observeReveals();
  translatePage();
  var pendingProduct = new URLSearchParams(window.location.search).get("pending");
  if (pendingProduct && app.user) {
    history.replaceState({}, "", path("index.html"));
    await addToCart(pendingProduct);
  }
}
async function addToCart(productId) {
  if (!requireLogin(productId)) return;
  var found = app.products.find(function (p) { return p.id === productId; });
  if (!found || found.stock < 1) return setToast("Ce produit est en rupture de stock.");
  var result = await db.rpc("add_to_cart", { p_product_id: productId });
  if (result.error) {
    if (result.error.message.indexOf("Maximum 2 units") !== -1) return setToast("Maximum 2 exemplaires de ce produit par commande.");
    if (result.error.message.indexOf("Insufficient stock") !== -1) return setToast("Le stock disponible est de " + found.stock + ".");
    return message("Impossible d’ajouter au panier : " + result.error.message);
  }
  await updateCartBadge();
  setToast("Produit ajouté à votre panier.");
}
async function toggleFavorite(productId) {
  if (!requireLogin()) return;
  var existing = app.favorites.indexOf(productId) !== -1;
  var result = existing
    ? await db.from("favorites").delete().eq("user_id", app.user.id).eq("product_id", productId)
    : await db.from("favorites").insert({ user_id: app.user.id, product_id: productId });
  if (result.error) return message("Impossible de modifier vos favoris : " + result.error.message);
  app.favorites = existing ? app.favorites.filter(function (id) { return id !== productId; }) : app.favorites.concat(productId);
  document.querySelectorAll('[data-favorite="' + productId + '"]').forEach(function (button) { button.classList.toggle("is-favorite", !existing); });
}
async function loadCart() {
  if (!requireLogin()) return;
  var result = await db.from("cart").select("id, quantity, product:products(id,name,price,promo_price,image_url,image_urls,stock)").eq("user_id", app.user.id);
  if (result.error) return message("Impossible de charger votre panier : " + result.error.message);
  app.cart = result.data || [];
  await updateCartBadge();
  drawCart();
}
function drawCart() {
  var view = document.getElementById("cart-view");
  if (!view) return;
  var activeRows = app.cart.filter(function (row) { return row.product; });
  var total = activeRows.reduce(function (s, row) { return s + currentPrice(row.product) * row.quantity; }, 0);
  if (!app.cart.length) { view.innerHTML = '<div class="empty-card"><h2>Votre panier est vide</h2><a class="btn" href="index.html#shop">Découvrir les produits</a></div>'; translatePage(); return; }
  view.innerHTML = (activeRows.length ? '<div class="cart-list">' + activeRows.map(function (row) {
    return '<article class="cart-line"><img src="' + esc(productImages(row.product)[0] || "") + '" alt=""><div><h3>' + esc(row.product.name) + '</h3><p>' + money(currentPrice(row.product)) + '</p><small>Maximum 2 exemplaires par commande</small></div><div class="cart-actions"><strong>' + money(currentPrice(row.product) * row.quantity) + '</strong><div class="qty"><button type="button" data-qty="' + row.id + '" data-delta="-1" aria-label="Retirer un exemplaire">−</button><span>' + row.quantity + '</span><button type="button" data-qty="' + row.id + '" data-delta="1" aria-label="Ajouter un exemplaire" ' + (row.quantity >= Math.min(2, row.product.stock) ? "disabled" : "") + '>+</button></div><button class="text-btn" data-remove="' + row.id + '">Retirer</button></div></article>';
  }).join("") + '</div>' : "") + app.cart.filter(function (row) { return !row.product; }).map(function (row) {
    return '<article class="cart-line"><div><h3>Produit indisponible</h3><p>Retirez cet article pour continuer.</p></div><button class="text-btn" data-remove="' + row.id + '">Retirer</button></article>';
  }).join("") + (activeRows.length ? '<div class="total-bar"><strong>Total ' + money(total) + '</strong><a class="btn" href="checkout.html">Commander</a></div>' : "");
  view.onclick = async function (event) {
    var qty = event.target.closest("[data-qty]"), remove = event.target.closest("[data-remove]");
    if (qty) {
      var row = app.cart.find(function (item) { return item.id === qty.dataset.qty; });
      var next = row.quantity + Number(qty.dataset.delta);
      if (next < 1) return;
      if (next > Math.min(2, Number(row.product.stock))) return setToast(next > 2 ? "Maximum 2 exemplaires de ce produit par commande." : "Stock insuffisant : " + row.product.stock + " disponible(s).");
      var changed = await db.from("cart").update({ quantity: next }).eq("id", row.id);
      if (changed.error) return message(changed.error.message);
    } else if (remove) {
      var removed = await db.from("cart").delete().eq("id", remove.dataset.remove);
      if (removed.error) return message(removed.error.message);
    } else return;
    await loadCart();
  };
  translatePage();
}
async function loadCheckout() {
  if (!requireLogin()) return;
  var cart = await db.from("cart").select("quantity, product:products(id,name,price,promo_price,stock)").eq("user_id", app.user.id);
  if (cart.error) return message(cart.error.message);
  var items = cart.data || [], total = items.reduce(function (sum, line) { return sum + currentPrice(line.product) * line.quantity; }, 0);
  if (!items.length) { document.getElementById("checkout-empty").classList.remove("is-hidden"); return; }
  if (items.some(function (line) { return Number(line.quantity) > 2; })) return message("Maximum 2 exemplaires de chaque produit par commande. Modifiez votre panier avant de continuer.");
  if (items.some(function (line) { return !line.product; })) return message("Un produit du panier n’est plus disponible. Retirez-le avant de commander.");
  document.getElementById("order-summary").innerHTML = "<h2>Votre commande</h2>" + items.map(function (line) { return "<p>" + line.quantity + " × " + esc(line.product.name) + " — " + money(currentPrice(line.product) * line.quantity) + "</p>"; }).join("") + "<strong>Total " + money(total) + "</strong>";
  var form = document.getElementById("checkout-form"); form.classList.remove("is-hidden");
  form.elements.name.value = profileName();
  var submitting = false;
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (submitting) return;
    submitting = true;
    var submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Création de la commande…";
    var payload = { user_id: app.user.id, customer_name: form.elements.name.value.trim(), phone: form.elements.phone.value.trim(), city: form.elements.city.value.trim(), address: form.elements.address.value.trim(), status: "pending", total: total };
    var created = await db.rpc("place_order", {
      p_customer_name: payload.customer_name, p_phone: payload.phone, p_city: payload.city, p_address: payload.address,
      p_items: items.map(function (line) { return { product_id: line.product.id, quantity: line.quantity }; })
    });
    if (created.error) {
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = "Place order";
      return message("Commande non créée : " + created.error.message);
    }
    form.classList.add("is-hidden");
    var thanks = document.getElementById("thanks");
    thanks.innerHTML = "<h2>Merci pour votre commande !</h2><p>Référence : " + esc(created.data) + ". Paiement à la livraison.</p><a class='btn' href='orders.html'>Suivre ma commande</a>";
    thanks.classList.remove("is-hidden");
    var cleared = await db.from("cart").delete().eq("user_id", app.user.id);
    if (cleared.error) return message("Commande enregistrée, mais impossible de vider le panier : " + cleared.error.message);
  });
  translatePage();
}
function validatePassword(password) {
  var upper = /[A-Z]/.test(password), digit = /\d/.test(password), length = password.length >= 8;
  var score = Number(length) + Number(upper) + Number(digit) + Number(/[a-z]/.test(password) && /[^A-Za-z0-9]/.test(password));
  return { valid: length && upper && digit, strength: score >= 4 ? "fort" : score >= 2 ? "moyen" : "faible" };
}
function initSignup() {
  var form = document.getElementById("signup-form"), error = document.getElementById("form-error");
  var password = form.elements.password, strength = document.getElementById("password-strength");
  if (password && strength) password.addEventListener("input", function () { strength.textContent = "Force : " + validatePassword(password.value).strength; });
  form.addEventListener("submit", async function (event) {
    event.preventDefault(); error.classList.add("is-hidden");
    var name = form.elements.name.value.trim(), email = form.elements.email.value.trim().toLowerCase(), pass = password.value;
    if (name.length < 2) return message("Saisissez votre nom (2 caractères minimum).", error);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return message("Saisissez une adresse e-mail valide.", error);
    if (!validatePassword(pass).valid) return message("Le mot de passe doit contenir 8 caractères minimum, une majuscule et un chiffre.", error);
    if (pass !== form.elements.confirm_password.value) return message("Les deux mots de passe ne correspondent pas.", error);
    var sent = await db.auth.signInWithOtp({ email: email, options: { shouldCreateUser: true, data: { full_name: name } } });
    if (sent.error) return message("Envoi du code impossible : " + sent.error.message, error);
    form.classList.add("is-hidden");
    var step = document.getElementById("otp-step"); step.classList.remove("is-hidden");
    error = step.querySelector("#otp-error");
    var deadline = Date.now() + 60000, timer = document.getElementById("otp-timer"), resend = document.getElementById("resend-otp");
    var interval = window.setInterval(function () {
      var seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      timer.textContent = "Renvoyer le code dans " + seconds + " s";
      if (!seconds) { clearInterval(interval); resend.disabled = false; timer.textContent = "Vous pouvez demander un nouveau code."; }
    }, 250);
    resend.disabled = true;
    resend.onclick = async function () {
      clearInterval(interval);
      var again = await db.auth.signInWithOtp({ email: email, options: { shouldCreateUser: true, data: { full_name: name } } });
      if (again.error) return message("Renvoyer le code impossible : " + again.error.message, error);
      resend.disabled = true; deadline = Date.now() + 60000;
      interval = window.setInterval(function () {
        var left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        timer.textContent = "Renvoyer le code dans " + left + " s";
        if (!left) { clearInterval(interval); resend.disabled = false; }
      }, 250);
    };
    document.getElementById("verify-otp").onclick = async function () {
      var token = Array.from(step.querySelectorAll("[data-otp]")).map(function (el) { return el.value; }).join("");
      if (!/^\d{6}$/.test(token)) return message("Saisissez les 6 chiffres du code reçu.", error);
      var verified = await db.auth.verifyOtp({ email: email, token: token, type: "email" });
      if (verified.error) return message("Code incorrect ou expiré. Vérifiez le code reçu par e-mail.", error);
      var changed = await db.auth.updateUser({ password: pass, data: { full_name: name } });
      if (changed.error) return message("E-mail vérifié, mais la création du mot de passe a échoué : " + changed.error.message, error);
      app.user = changed.data.user;
      var createdProfile = await loadOrCreateProfile(app.user.id);
      if (createdProfile.error) return message("E-mail vérifié et compte créé, mais le profil n’a pas pu être chargé. Exécutez le SQL de réparation Supabase, puis reconnectez-vous. Détail : " + createdProfile.error.message, error);
      app.profile = createdProfile.data;
      await navigate(path(nextPage()));
    };
    step.querySelectorAll("[data-otp]").forEach(function (input, index, list) {
      input.addEventListener("input", function () { input.value = input.value.replace(/\D/g, "").slice(-1); if (input.value && list[index + 1]) list[index + 1].focus(); });
      input.addEventListener("keydown", function (ev) { if (ev.key === "Backspace" && !input.value && list[index - 1]) list[index - 1].focus(); });
    });
  });
}
function initLogin() {
  var form = document.getElementById("login-form");
  var forgotForm = document.getElementById("forgot-password-form");
  var forgotSuccess = document.getElementById("forgot-password-success");
  var forgot = document.getElementById("forgot-password-link");
  function showLogin() {
    form.classList.remove("is-hidden");
    forgotForm.classList.add("is-hidden");
    forgotSuccess.classList.add("is-hidden");
    forgot.setAttribute("aria-expanded", "false");
    document.getElementById("form-error").classList.add("is-hidden");
    form.elements.identifier.focus();
  }
  if (forgot) forgot.addEventListener("click", function (event) {
    event.preventDefault();
    forgotForm.elements.email.value = form.elements.identifier.value.trim();
    form.classList.add("is-hidden");
    forgotForm.classList.remove("is-hidden");
    forgot.setAttribute("aria-expanded", "true");
    forgotForm.elements.email.focus();
  });
  document.querySelectorAll("[data-forgot-back]").forEach(function (button) {
    button.addEventListener("click", showLogin);
  });
  forgotForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var email = forgotForm.elements.email.value.trim().toLowerCase();
    var error = document.getElementById("forgot-password-error");
    error.classList.add("is-hidden");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return message("Saisissez une adresse e-mail valide.", error);
    var submit = forgotForm.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Envoi en cours…";
    var redirectTo = new URL(path("reset-password.html"), window.location.href).href;
    var sent = await db.auth.resetPasswordForEmail(email, { redirectTo: redirectTo });
    submit.disabled = false;
    submit.textContent = "Envoyer le lien";
    if (sent.error) return message("Impossible d’envoyer le lien : " + sent.error.message + ". Vérifiez aussi l’adresse de redirection autorisée dans Supabase.", error);
    forgotForm.classList.add("is-hidden");
    forgotSuccess.classList.remove("is-hidden");
    document.getElementById("forgot-password-email").textContent = email;
    document.getElementById("forgot-password-success-title").focus();
  });
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var error = document.getElementById("form-error");
    error.classList.add("is-hidden");
    error.classList.remove("form-success");
    var result = await db.auth.signInWithPassword({ email: form.elements.identifier.value.trim(), password: form.elements.password.value });
    if (result.error) return message("Connexion impossible : e-mail ou mot de passe incorrect.");
    var profile = await loadOrCreateProfile(result.data.user.id);
    if (profile.error) return message("Profil introuvable ou inaccessible. Vérifiez la fonction ensure_my_profile dans Supabase. Détail : " + profile.error.message);
    app.user = result.data.user;
    app.profile = profile.data;
    await navigate(profile.data.role === "admin" ? path("admin/index.html") : path(nextPage()));
  });
}
function initResetPassword() {
  var form = document.getElementById("reset-password-form");
  var error = document.getElementById("reset-password-error");
  var status = document.getElementById("reset-password-status");
  if (!form || !error || !status) return;
  if (!app.user || !app.passwordRecovery) {
    form.classList.add("is-hidden");
    status.classList.remove("is-hidden");
    status.innerHTML = '<p class="eyebrow">Lien de sécurité</p><h2>Ce lien n’est pas valide</h2><p>Le lien a peut-être expiré ou a déjà été utilisé. Demandez-en un nouveau depuis la page de connexion.</p><a class="btn" href="' + path("login.html") + '">Demander un nouveau lien</a>';
    status.querySelector("h2").setAttribute("tabindex", "-1");
    status.querySelector("h2").focus();
    return;
  }
  var password = form.elements.password;
  var confirmation = form.elements.confirm_password;
  var strengthText = document.getElementById("password-strength-text");
  var matchText = document.getElementById("password-match");
  var meter = form.querySelector(".password-strength-meter");
  function updatePasswordFeedback() {
    var value = password.value;
    var checks = {
      length: value.length >= 8,
      uppercase: /[A-Z]/.test(value),
      digit: /\d/.test(value)
    };
    Object.keys(checks).forEach(function (rule) {
      var item = form.querySelector('[data-password-rule="' + rule + '"]');
      item.classList.toggle("is-met", checks[rule]);
      item.setAttribute("aria-label", item.textContent + (checks[rule] ? " — validé" : " — requis"));
    });
    var score = Number(checks.length) + Number(checks.uppercase) + Number(checks.digit) +
      Number(/[a-z]/.test(value) && /[^A-Za-z0-9]/.test(value));
    var level = !value ? "" : score >= 4 ? "strong" : score >= 2 ? "medium" : "weak";
    meter.dataset.level = level;
    strengthText.textContent = !value ? "Force du mot de passe : à évaluer" :
      "Force du mot de passe : " + (level === "strong" ? "forte" : level === "medium" ? "moyenne" : "faible");
    matchText.classList.remove("is-match", "is-mismatch");
    if (!confirmation.value) matchText.textContent = "";
    else if (password.value === confirmation.value) {
      matchText.textContent = "Les mots de passe correspondent.";
      matchText.classList.add("is-match");
    } else {
      matchText.textContent = "Les mots de passe ne correspondent pas.";
      matchText.classList.add("is-mismatch");
    }
  }
  password.addEventListener("input", updatePasswordFeedback);
  confirmation.addEventListener("input", updatePasswordFeedback);
  form.querySelectorAll("[data-password-toggle]").forEach(function (toggle) {
    toggle.addEventListener("click", function () {
      var input = form.elements[toggle.dataset.passwordToggle];
      var visible = input.type === "password";
      input.type = visible ? "text" : "password";
      toggle.textContent = visible ? "Masquer" : "Afficher";
      toggle.setAttribute("aria-label", (visible ? "Masquer " : "Afficher ") +
        (toggle.dataset.passwordToggle === "password" ? "le mot de passe" : "la confirmation"));
      toggle.setAttribute("aria-pressed", visible ? "true" : "false");
      input.focus();
    });
  });
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    error.classList.add("is-hidden");
    updatePasswordFeedback();
    if (!validatePassword(password.value).valid) return message("Respectez les trois critères affichés pour choisir un mot de passe valide.", error);
    if (password.value !== confirmation.value) return message("Les deux mots de passe ne correspondent pas.", error);
    var submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Mise à jour en cours…";
    var updated = await db.auth.updateUser({ password: password.value });
    if (updated.error) {
      submit.disabled = false;
      submit.textContent = "Enregistrer le nouveau mot de passe";
      return message("Impossible de modifier le mot de passe : " + updated.error.message, error);
    }
    var signedOut = await db.auth.signOut();
    if (signedOut.error) {
      submit.disabled = false;
      submit.textContent = "Enregistrer le nouveau mot de passe";
      return message("Mot de passe modifié, mais la fermeture de session a échoué. Reconnectez-vous avec le nouveau mot de passe.", error);
    }
    app.user = null;
    app.profile = null;
    app.passwordRecovery = false;
    form.classList.add("is-hidden");
    status.classList.remove("is-hidden");
    status.innerHTML = '<span class="reset-success-icon" aria-hidden="true">✓</span><p class="eyebrow">Tout est prêt</p><h2>Mot de passe modifié</h2><p>Votre mot de passe a bien été mis à jour. Vous pouvez maintenant vous connecter en toute sécurité.</p><a class="btn" href="' + path("login.html") + '">Se connecter</a>';
    status.querySelector("h2").setAttribute("tabindex", "-1");
    status.querySelector("h2").focus();
  });
}
async function loadProfile() {
  var view = document.getElementById("profile-view");
  if (!view) return;
  if (!requireLogin()) return;
  var orders = await db.from("orders").select("id", { count: "exact", head: true }).eq("user_id", app.user.id);
  if (orders.error) return message("Impossible de charger votre profil : " + orders.error.message);
  var favorites = await db.from("favorites").select("product_id, product:products(id,name,image_url,price)").eq("user_id", app.user.id);
  if (favorites.error) return message("Impossible de charger vos favoris : " + favorites.error.message);
  view.innerHTML = '<article class="profile-card"><p class="eyebrow">Mon compte</p><h2>' + esc(profileName()) + '</h2><p>' + esc(app.user.email) + '</p><p>Commandes : ' + orders.count + '</p><button class="btn btn-ghost" id="profile-logout">Déconnexion</button></article><section class="band"><h2>Mes favoris</h2><div class="product-grid">' + (favorites.data || []).map(function (row) {
    return '<article class="product-card">' + (row.product && row.product.image_url ? '<img src="' + esc(row.product.image_url) + '" alt="">' : "") + '<h3>' + esc(row.product ? row.product.name : "Produit indisponible") + '</h3>' + (row.product ? '<p>' + money(row.product.price) + '</p>' : "") + '<button class="text-btn" data-unfavorite="' + row.product_id + '">Retirer des favoris</button></article>';
  }).join("") + '</div></section>';
  document.getElementById("profile-logout").onclick = function () {
    var button = document.getElementById("logout-btn");
    if (button) button.click();
  };
  view.addEventListener("click", async function (event) {
    var button = event.target.closest("[data-unfavorite]");
    if (!button) return;
    var removed = await db.from("favorites").delete().eq("user_id", app.user.id).eq("product_id", button.dataset.unfavorite);
    if (removed.error) return message("Impossible de retirer ce favori : " + removed.error.message);
    await loadProfile();
  });
  translatePage();
}
async function loadFavorites() {
  if (!requireLogin()) return;
  var view = document.getElementById("favorites-view");
  if (!view) return;
  var result = await db.from("favorites")
    .select("product_id, product:products(*, category:categories(name, name_en, name_ar, slug))")
    .eq("user_id", app.user.id)
    .order("created_at", { ascending: false });
  if (result.error) return message("Impossible de charger vos favoris : " + result.error.message);
  var rows = result.data || [];
  app.favorites = rows.map(function (row) { return row.product_id; });
  var products = rows.map(function (row) { return row.product; }).filter(Boolean);
  view.innerHTML = products.length
    ? '<div class="product-grid">' + products.map(card).join("") + '</div>'
    : '<div class="empty-card"><h2>Votre liste est vide</h2><p>Ajoutez un produit à vos favoris depuis la boutique.</p><a class="btn" href="index.html#shop">Découvrir</a></div>';
  view.onclick = async function (event) {
    var button = event.target.closest("[data-favorite]");
    if (!button) return;
    await toggleFavorite(button.dataset.favorite);
    await loadFavorites();
  };
  observeReveals();
}
async function loadOrders(admin) {
  if (!app.user) return requireLogin();
  var query = db.from("orders").select("*, order_items(quantity,unit_price,product_id,product:products(name))").order("created_at", { ascending: false });
  if (!admin) query = query.eq("user_id", app.user.id);
  var result = await query;
  if (result.error) return message("Impossible de charger les commandes : " + result.error.message);
  var view = document.getElementById(admin ? "admin-orders" : "orders-view");
  if (!view) return;
  var orders = result.data || [];
  var customerReviews = [];
  if (!admin) {
    var reviewResult = await db.from("reviews").select("order_id,product_id,rating,is_approved").eq("user_id", app.user.id);
    if (reviewResult.error) return message("Impossible de charger vos avis : " + reviewResult.error.message + ". Vérifiez que supabase/reviews-order-migration.sql a été exécuté dans Supabase.");
    customerReviews = reviewResult.data || [];
  }
  var filters = document.getElementById("admin-order-filters");
  var search = document.getElementById("admin-order-search");
  var statusFilter = filters ? filters.dataset.activeFilter || "all" : "all";
  var searchTerm = search ? search.value.trim().toLocaleLowerCase() : "";
  function drawOrderList() {
    var visible = orders.filter(function (order) {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!searchTerm) return true;
      var products = (order.order_items || []).map(function (item) { return item.product && item.product.name || ""; }).join(" ");
      var haystack = [order.id, order.customer_name, order.phone, order.city, order.address, order.status, products].join(" ").toLocaleLowerCase();
      return haystack.indexOf(searchTerm) !== -1;
    });
    if (filters) {
      var statuses = ["all", "pending", "confirmed", "delivered", "cancelled"];
      filters.innerHTML = statuses.map(function (status) {
        var count = status === "all" ? orders.length : orders.filter(function (order) { return order.status === status; }).length;
        var label = { all: "Toutes", pending: "En attente", confirmed: "Confirmées", delivered: "Livrées", cancelled: "Annulées" }[status];
        return '<button type="button" class="chip' + (statusFilter === status ? " is-on" : "") + '" data-order-filter="' + status + '">' + label + ' <span class="chip-count">' + count + '</span></button>';
      }).join("");
      filters.dataset.activeFilter = statusFilter;
    }
    view.innerHTML = visible.map(function (order) {
      var statusLabels = { pending: "En attente", confirmed: "Confirmée", delivered: "Livrée", cancelled: "Annulée" };
      var orderItems = (order.order_items || []).map(function (item) {
        if (!admin) {
          var existingReview = customerReviews.find(function (review) {
            return review.order_id === order.id && review.product_id === item.product_id;
          });
          var reviewSection = "";
          if (order.status === "delivered" && item.product_id) {
            reviewSection = existingReview
              ? '<p class="order-review-submitted">' + "★".repeat(existingReview.rating) + "☆".repeat(5 - existingReview.rating) + ' · ' + (existingReview.is_approved ? "Avis publié" : "Avis envoyé, en attente de validation") + '</p>'
              : '<div class="order-review-form" data-review-order="' + esc(order.id) + '" data-review-product="' + esc(item.product_id) + '"><label>Votre note<select data-review-rating aria-label="Votre note"><option value="5">5 étoiles</option><option value="4">4 étoiles</option><option value="3">3 étoiles</option><option value="2">2 étoiles</option><option value="1">1 étoile</option></select></label><label>Votre avis<textarea data-review-comment maxlength="1000" rows="2" placeholder="Partagez votre expérience (10 caractères minimum)" required></textarea></label><button type="button" class="btn btn-small" data-submit-review>Envoyer mon avis</button></div>';
          } else if (order.status !== "delivered") {
            reviewSection = '<p class="order-review-locked">Vous pourrez donner votre avis lorsque cette commande sera livrée.</p>';
          }
          return '<li class="customer-order-item"><div class="customer-order-item-line"><span><strong>' + item.quantity + ' ×</strong> ' + esc(item.product && item.product.name || "Produit") + '</span><strong>' + money(item.unit_price * item.quantity) + '</strong></div>' + reviewSection + '</li>';
        }
        return '<li><span><strong>' + item.quantity + ' ×</strong> ' + esc(item.product && item.product.name || "Produit") + '</span><strong>' + money(item.unit_price * item.quantity) + '</strong></li>';
      }).join("");
      if (!admin) {
        return '<article class="order-card customer-order-card"><header class="customer-order-heading"><div class="customer-order-reference"><strong>Commande #' + esc(order.id.slice(0, 8)) + '</strong><time datetime="' + esc(order.created_at) + '">' + new Date(order.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + '</time></div><span class="status status-' + esc(order.status) + '">' + esc(statusLabels[order.status] || order.status) + '</span></header><div class="customer-order-summary"><p><span>Livraison</span><strong>' + esc(order.customer_name) + ' · ' + esc(order.city) + '</strong></p><p><span>Total de la commande</span><strong>' + money(order.total) + '</strong></p></div><ul class="customer-order-items">' + orderItems + '</ul><p class="customer-order-address"><span>Adresse</span> ' + esc(order.address) + '</p></article>';
      }
      return '<article class="order-card"><header><strong>' + esc(order.id.slice(0, 8)) + '</strong><span>' + new Date(order.created_at).toLocaleDateString() + '</span><span class="status status-' + esc(order.status) + '">' + esc(statusLabels[order.status] || order.status) + '</span></header><p>' + esc(order.customer_name) + ' · ' + esc(order.city) + ' · ' + esc(order.phone) + ' · ' + money(order.total) + '</p><ul>' + (order.order_items || []).map(function (item) { return '<li>' + item.quantity + ' × ' + esc(item.product && item.product.name || "Produit") + ' — ' + money(item.unit_price * item.quantity) + '</li>'; }).join("") + '</ul><div class="row-actions"><label class="status-control">Statut<select data-status="' + order.id + '"><option value="pending">En attente</option><option value="confirmed">Confirmée</option><option value="delivered">Livrée</option><option value="cancelled">Annulée</option></select></label></div></article>';
    }).join("") || (admin
      ? '<div class="empty-card"><h3>Aucune commande</h3><p>Aucun résultat pour ce filtre. Pour les données de test, exécutez le bloc démo de supabase/seed.sql avec l’e-mail d’un compte cliente dédié.</p></div>'
      : '<p class="empty">Aucune commande ne correspond à ces filtres.</p>');
    var count = document.getElementById("admin-order-count");
    if (count) count.textContent = visible.length + (visible.length === 1 ? " commande affichée" : " commandes affichées");
    if (admin) {
      view.querySelectorAll("[data-status]").forEach(function (select) {
        var order = orders.find(function (item) { return item.id === select.dataset.status; });
        select.value = order.status;
        select.onchange = async function () {
          var updated = await db.from("orders").update({ status: select.value }).eq("id", order.id);
          if (updated.error) { select.value = order.status; return message("Statut non modifié : " + updated.error.message); }
          await loadOrders(true);
          if (document.getElementById("stats")) await loadDashboard();
        };
      });
    }
  }
  if (filters) filters.onclick = function (event) {
    var button = event.target.closest("[data-order-filter]");
    if (!button) return;
    statusFilter = button.dataset.orderFilter;
    filters.dataset.activeFilter = statusFilter;
    drawOrderList();
  };
  if (search) search.oninput = function () { searchTerm = search.value.trim().toLocaleLowerCase(); drawOrderList(); };
  if (!admin) view.onclick = async function (event) {
    var submit = event.target.closest("[data-submit-review]");
    if (!submit) return;
    var reviewForm = submit.closest("[data-review-order][data-review-product]");
    if (!reviewForm) return;
    var comment = reviewForm.querySelector("[data-review-comment]").value.trim();
    var rating = Number(reviewForm.querySelector("[data-review-rating]").value);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return message("Choisissez une note entre 1 et 5 étoiles.");
    if (comment.length < 10) return message("Votre avis doit contenir au moins 10 caractères.");
    submit.disabled = true;
    var inserted = await db.from("reviews").insert({
      user_id: app.user.id,
      order_id: reviewForm.dataset.reviewOrder,
      product_id: reviewForm.dataset.reviewProduct,
      rating: rating,
      comment: comment,
      is_approved: true
    });
    if (inserted.error) {
      submit.disabled = false;
      return message("Avis non envoyé : " + inserted.error.message);
    }
    setToast("Merci ! Votre avis vérifié est publié.");
    await loadOrders(false);
  };
  drawOrderList();
  translatePage();
}
async function loadDashboard() {
  var [orders, products, clients, messages] = await Promise.all([
    db.from("orders").select("id,total,status,created_at,order_items(quantity,product:products(name))").order("created_at", { ascending: false }),
    db.from("products").select("id,name,stock,is_active").order("name"),
    db.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    db.from("messages").select("name,email,message,created_at").order("created_at", { ascending: false }).limit(3)
  ]);
  if (orders.error || products.error || clients.error || messages.error) return message("Erreur de chargement des statistiques : " + (orders.error || products.error || clients.error || messages.error).message);
  var data = orders.data || [], today = new Date(); today.setHours(0, 0, 0, 0);
  var month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  var revenue = function (from) { return data.filter(function (o) { return o.status === "confirmed" || o.status === "delivered"; }).filter(function (o) { return new Date(o.created_at) >= from; }).reduce(function (n, o) { return n + Number(o.total); }, 0); };
  var states = ["pending", "confirmed", "delivered", "cancelled"];
  document.getElementById("stats").innerHTML = '<article class="stat-card"><strong>' + money(revenue(today)) + '</strong><span>Ventes aujourd’hui</span></article><article class="stat-card"><strong>' + money(revenue(month)) + '</strong><span>Ventes ce mois</span></article><article class="stat-card"><strong>' + data.length + '</strong><span>Commandes</span></article><article class="stat-card"><strong>' + (clients.count || 0) + '</strong><span>Clientes</span></article>';
  var statusLabels = { pending: "En attente", confirmed: "Confirmées", delivered: "Livrées", cancelled: "Annulées" };
  var breakdown = states.map(function (status) { return '<span class="status-count status-count-' + status + '"><i aria-hidden="true"></i>' + statusLabels[status] + '<strong>' + data.filter(function (o) { return o.status === status; }).length + '</strong></span>'; }).join("");
  var statusEl = document.getElementById("status-breakdown"); if (statusEl) statusEl.innerHTML = breakdown;
  var low = (products.data || []).filter(function (p) { return p.is_active && p.stock < 5; });
  var stockEl = document.getElementById("stock-alerts");
  if (stockEl) stockEl.innerHTML = low.map(function (p) { return '<div class="stock-row dashboard-stock-row"><strong>' + esc(p.name) + '</strong><span class="stock-alert ' + (p.stock === 0 ? "is-out" : "is-low") + '">' + (p.stock === 0 ? "Rupture" : p.stock + " restant(s)") + '</span><input type="number" min="0" data-stock="' + p.id + '" value="' + p.stock + '" aria-label="Stock de ' + esc(p.name) + '"><button class="btn btn-small" data-save-stock="' + p.id + '">Enregistrer</button></div>'; }).join("") || "<p>Aucune alerte de stock.</p>";
  if (stockEl) stockEl.onclick = async function (event) {
    var button = event.target.closest("[data-save-stock]"); if (!button) return;
    var id = button.dataset.saveStock, value = Number(stockEl.querySelector('[data-stock="' + id + '"]').value);
    var saved = await db.from("products").update({ stock: value }).eq("id", id);
    if (saved.error) return message("Stock non modifié : " + saved.error.message);
    setToast("Stock mis à jour."); await loadDashboard();
  };
  var recent = document.getElementById("recent-orders");
  if (recent) recent.innerHTML = data.slice(0, 5).map(function (o) { return '<article class="dashboard-order-row"><span class="order-reference">#' + esc(o.id.slice(0, 8)) + '</span><span class="status status-' + esc(o.status) + '">' + esc(statusLabels[o.status] || o.status) + '</span><strong>' + money(o.total) + '</strong></article>'; }).join("") || "<p>Aucune commande.</p>";
  var latestMessages = document.getElementById("latest-messages");
  if (latestMessages) latestMessages.innerHTML = (messages.data || []).map(function (item) { return '<article class="message-card dashboard-message-card"><div class="message-card-heading"><strong>' + esc(item.name) + '</strong><a href="mailto:' + esc(item.email) + '">' + esc(item.email) + '</a></div><p class="message-text">' + esc(item.message) + '</p><footer><time datetime="' + esc(item.created_at) + '">' + new Date(item.created_at).toLocaleString("fr-FR") + '</time><a class="message-reply" href="' + esc(replyHref(item)) + '" target="_blank" rel="noopener noreferrer">Répondre</a></footer></article>'; }).join("") || "<p>Aucun message reçu.</p>";
  var chart = document.getElementById("chart");
  var periodFilters = document.getElementById("chart-period-filters");
  var customRange = document.getElementById("custom-date-range");
  var startInput = document.getElementById("chart-date-start");
  var endInput = document.getElementById("chart-date-end");
  var rangeError = document.getElementById("chart-range-error");
  var summary = document.getElementById("chart-period-summary");
  function inputDate(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }
  if (startInput && !startInput.value) { var defaultStart = new Date(); defaultStart.setDate(defaultStart.getDate() - 6); startInput.value = inputDate(defaultStart); }
  if (endInput && !endInput.value) endInput.value = inputDate(new Date());
  function startOfDay(date) { var result = new Date(date); result.setHours(0, 0, 0, 0); return result; }
  function buildBuckets(period) {
    var now = new Date(), start, end, buckets = [];
    if (period === "custom") {
      if (!startInput || !endInput || !startInput.value || !endInput.value) return null;
      start = new Date(startInput.value + "T00:00:00");
      var selectedEnd = new Date(endInput.value + "T00:00:00");
      if (isNaN(start.getTime()) || isNaN(selectedEnd.getTime()) || start > selectedEnd) return null;
      end = new Date(selectedEnd); end.setDate(end.getDate() + 1);
      var days = Math.ceil((end - start) / 86400000);
      if (days <= 31) {
        for (var customDay = new Date(start); customDay < end; customDay.setDate(customDay.getDate() + 1)) {
          var nextDay = new Date(customDay); nextDay.setDate(nextDay.getDate() + 1);
          buckets.push({ start: new Date(customDay), end: nextDay < end ? nextDay : new Date(end), label: customDay.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) });
        }
      } else {
        var monthCursor = new Date(start.getFullYear(), start.getMonth(), 1);
        while (monthCursor < end) {
          var nextMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
          buckets.push({
            start: monthCursor < start ? new Date(start) : new Date(monthCursor),
            end: nextMonth < end ? nextMonth : new Date(end),
            label: monthCursor.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" })
          });
          monthCursor = nextMonth;
        }
      }
      return { buckets: buckets, start: start, end: end, title: days <= 31 ? "Chiffre d’affaires journalier" : "Chiffre d’affaires mensuel" };
    }
    if (period === "day") {
      start = startOfDay(now); end = new Date(start); end.setDate(end.getDate() + 1);
      for (var hour = 0; hour < 24; hour++) {
        var hourStart = new Date(start); hourStart.setHours(hour);
        var hourEnd = new Date(hourStart); hourEnd.setHours(hour + 1);
        buckets.push({ start: hourStart, end: hourEnd, label: hour % 3 === 0 ? String(hour).padStart(2, "0") + "h" : "" });
      }
      return { buckets: buckets, start: start, end: end, title: "Chiffre d’affaires par heure" };
    }
    if (period === "week" || period === "month") {
      var count = period === "week" ? 7 : 30;
      end = startOfDay(now); end.setDate(end.getDate() + 1);
      start = new Date(end); start.setDate(start.getDate() - count);
      for (var day = new Date(start); day < end; day.setDate(day.getDate() + 1)) {
        var dayEnd = new Date(day); dayEnd.setDate(dayEnd.getDate() + 1);
        buckets.push({ start: new Date(day), end: dayEnd, label: day.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" }) });
      }
      return { buckets: buckets, start: start, end: end, title: "Chiffre d’affaires journalier" };
    }
    end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    for (var monthDate = new Date(start); monthDate < end; monthDate.setMonth(monthDate.getMonth() + 1)) {
      var monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1);
      buckets.push({ start: new Date(monthDate), end: monthEnd, label: monthDate.toLocaleDateString("fr-FR", { month: "short" }) });
    }
    return { buckets: buckets, start: start, end: end, title: "Chiffre d’affaires mensuel" };
  }
  function drawChart(period) {
    if (!chart) return;
    var config = buildBuckets(period);
    if (!config) {
      if (rangeError) { rangeError.textContent = "Sélectionnez une période valide : la date de début doit précéder la date de fin."; rangeError.classList.remove("is-hidden"); }
      return;
    }
    if (rangeError) rangeError.classList.add("is-hidden");
    var sales = data.filter(function (order) { return order.status === "confirmed" || order.status === "delivered"; });
    var totals = config.buckets.map(function (bucket) {
      return sales.filter(function (order) {
        var created = new Date(order.created_at);
        return created >= bucket.start && created < bucket.end;
      }).reduce(function (sum, order) { return sum + Number(order.total); }, 0);
    });
    var peak = Math.max.apply(null, totals.concat([0]));
    chart.dataset.period = period;
    chart.innerHTML = peak === 0
      ? '<p class="chart-empty">Aucune vente confirmée ou livrée sur cette période. Pour tester le graphique, exécutez le bloc de commandes démo dans supabase/seed.sql avec un compte cliente test.</p>'
      : config.buckets.map(function (bucket, index) {
        var height = Math.max(4, totals[index] / peak * 100);
        return '<div class="chart-bar-wrap"><div class="chart-bar" style="height:' + height + '%" title="' + money(totals[index]) + '"></div><small>' + bucket.label + '</small><strong>' + money(totals[index]) + '</strong></div>';
      }).join("");
    var periodRevenue = sales.filter(function (order) { var created = new Date(order.created_at); return created >= config.start && created < config.end; }).reduce(function (sum, order) { return sum + Number(order.total); }, 0);
    var periodOrders = sales.filter(function (order) { var created = new Date(order.created_at); return created >= config.start && created < config.end; }).length;
    var startLabel = config.start.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
    var endLabel = new Date(config.end.getTime() - 1).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
    var periodNote = document.getElementById("period-note");
    var chartTitle = document.getElementById("chart-title");
    if (periodNote) periodNote.textContent = "Du " + startLabel + " au " + endLabel + " · commandes confirmées et livrées.";
    if (chartTitle) chartTitle.textContent = config.title;
    if (summary) summary.innerHTML = '<strong>' + money(periodRevenue) + '</strong><span>' + periodOrders + (periodOrders === 1 ? " commande prise en compte" : " commandes prises en compte") + '</span>';
  }
  if (periodFilters) {
    periodFilters.querySelectorAll("[data-chart-period]").forEach(function (button) {
      var isSelected = button.dataset.chartPeriod === (periodFilters.dataset.activePeriod || "week");
      button.classList.toggle("is-on", isSelected);
      button.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });
    periodFilters.onclick = function (event) {
      var button = event.target.closest("[data-chart-period]");
      if (!button) return;
      var period = button.dataset.chartPeriod;
      periodFilters.dataset.activePeriod = period;
      periodFilters.querySelectorAll("[data-chart-period]").forEach(function (item) {
        var selected = item === button;
        item.classList.toggle("is-on", selected);
        item.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      if (customRange) customRange.classList.toggle("is-hidden", period !== "custom");
      if (period !== "custom") drawChart(period);
    };
  }
  if (customRange) customRange.classList.toggle("is-hidden", !periodFilters || periodFilters.dataset.activePeriod !== "custom");
  var applyRange = document.getElementById("apply-chart-range");
  if (applyRange) applyRange.onclick = function () { drawChart("custom"); };
  drawChart(periodFilters && periodFilters.dataset.activePeriod || "week");
  var top = {};
  data.filter(function (order) { return order.status === "confirmed" || order.status === "delivered"; }).forEach(function (order) { (order.order_items || []).forEach(function (item) { var name = item.product && item.product.name || "Produit"; top[name] = (top[name] || 0) + item.quantity; }); });
  var best = Object.keys(top).sort(function (a, b) { return top[b] - top[a]; })[0];
  var topNode = document.getElementById("top-products"); if (topNode) topNode.textContent = best ? best + " (" + top[best] + ")" : "Aucune vente.";
  var clientsByOrders = {};
  data.filter(function (order) { return order.status !== "cancelled"; }).forEach(function (order) {
    clientsByOrders[order.customer_name] = (clientsByOrders[order.customer_name] || 0) + 1;
  });
  var topClient = Object.keys(clientsByOrders).sort(function (a, b) { return clientsByOrders[b] - clientsByOrders[a]; })[0];
  var topClientNode = document.getElementById("top-clients");
  if (topClientNode) topClientNode.textContent = topClient ? topClient + " (" + clientsByOrders[topClient] + " commandes)" : "Aucune commande.";
  translatePage();
}
async function initProductsAdmin() {
  var form = document.getElementById("product-form"); if (!form) return;
  var imageInput = document.getElementById("image-file"), products = [], editingProductId = null;
  var imagePreviewList = document.getElementById("image-preview-list"), imageDraft = [];
  var search = document.getElementById("product-filter-bar");
  if (search) {
    search.innerHTML = '<input class="filter-search" type="search" placeholder="Rechercher un produit…" aria-label="Rechercher un produit"><div class="product-status-filters" id="product-status-filters" role="group" aria-label="Filtrer les produits par disponibilité" data-active-filter="all"></div>';
  }
  var select = form.elements.category;
  var cats = await db.from("categories").select("id,name,slug").order("sort_order");
  if (cats.error) return message(cats.error.message);
  select.innerHTML = cats.data.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join("");
  function renderImageDraft() {
    imagePreviewList.innerHTML = imageDraft.map(function (image, index) {
      var source = image.objectUrl || image.url;
      return '<div class="image-preview-card"><img src="' + esc(source) + '" alt="Photo produit ' + (index + 1) + '"><button type="button" class="image-preview-remove" data-remove-product-image="' + index + '" aria-label="Retirer la photo ' + (index + 1) + '">×</button><span>Photo ' + (index + 1) + (index === 0 ? ' · principale' : '') + '</span></div>';
    }).join("");
  }
  function clearImageDraft() {
    imageDraft.forEach(function (image) { if (image.objectUrl) URL.revokeObjectURL(image.objectUrl); });
    imageDraft = [];
    imageInput.value = "";
    renderImageDraft();
  }
  function editImageDraft(product) {
    clearImageDraft();
    imageDraft = productImages(product).map(function (url) { return { url: url }; });
    renderImageDraft();
  }
  function renderProducts() {
    var statusFilters = document.getElementById("product-status-filters");
    var status = statusFilters ? statusFilters.dataset.activeFilter || "all" : "all";
    var query = search ? search.querySelector("input").value.trim().toLocaleLowerCase() : "";
    var matching = products.filter(function (p) {
      var matchesStatus = status === "all" || (status === "active" ? p.is_active : !p.is_active);
      var matchesSearch = (p.name + " " + (p.description || "")).toLocaleLowerCase().indexOf(query) !== -1;
      return matchesStatus && matchesSearch;
    });
    if (statusFilters) {
      statusFilters.innerHTML = [
        { id: "all", label: "Tous", count: products.length },
        { id: "active", label: "Actifs", count: products.filter(function (p) { return p.is_active; }).length },
        { id: "inactive", label: "Inactifs", count: products.filter(function (p) { return !p.is_active; }).length }
      ].map(function (filter) {
        return '<button type="button" class="chip' + (status === filter.id ? " is-on" : "") + '" data-product-filter="' + filter.id + '" aria-pressed="' + (status === filter.id) + '">' + filter.label + ' <span class="chip-count">' + filter.count + '</span></button>';
      }).join("");
    }
    document.getElementById("product-count").textContent = matching.length + " produit(s) affiché(s) sur " + products.length;
    document.getElementById("product-list").innerHTML = matching.map(function (p) {
      return '<article class="stock-row product-admin-row"><div class="product-admin-identity"><div class="product-admin-name"><strong>' + esc(p.name) + '</strong><span class="product-visibility ' + (p.is_active ? "is-active" : "is-inactive") + '">' + (p.is_active ? "Actif" : "Inactif") + '</span></div><span class="product-admin-price">' + money(p.price) + (p.category ? " · " + esc(p.category.name) : "") + '</span></div><label class="product-stock-control">Stock disponible<input type="number" min="0" step="1" data-product-stock="' + p.id + '" value="' + p.stock + '" aria-label="Stock de ' + esc(p.name) + '"></label><div class="product-admin-actions"><button type="button" class="btn btn-small" data-update-stock="' + p.id + '">Enregistrer stock</button><button type="button" class="btn btn-small btn-ghost" data-edit-product="' + p.id + '">Modifier</button><button type="button" class="btn btn-small ' + (p.is_active ? "btn-product-disable" : "btn-product-enable") + '" data-toggle-product="' + p.id + '">' + (p.is_active ? "Désactiver" : "Activer") + '</button></div></article>';
    }).join("") || '<p class="empty product-empty">Aucun produit ne correspond à ces critères.</p>';
  }
  async function refresh() {
    var res = await db.from("products").select("*,category:categories(name)").order("created_at", { ascending: false });
    if (res.error) return message(res.error.message);
    products = res.data || [];
    renderProducts();
  }
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var imageUrls = [];
    for (var imageIndex = 0; imageIndex < imageDraft.length; imageIndex++) {
      var image = imageDraft[imageIndex];
      if (image.file) {
        var key = app.user.id + "/" + crypto.randomUUID() + "-" + image.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        var uploaded = await db.storage.from("products").upload(key, image.file, { upsert: false });
        if (uploaded.error) return message("Téléversement de la photo " + (imageIndex + 1) + " échoué : " + uploaded.error.message);
        imageUrls.push(db.storage.from("products").getPublicUrl(key).data.publicUrl);
      } else if (image.url) imageUrls.push(image.url);
    }
    var currentlyEditing = editingProductId && products.find(function (item) { return item.id === editingProductId; });
    var payload = { name: form.elements.name.value.trim(), price: Number(form.elements.price.value), promo_price: Number(form.elements.promo.value) || null, promo_ends_at: form.elements.promo_ends_at.value ? new Date(form.elements.promo_ends_at.value).toISOString() : null, category_id: form.elements.category.value, stock: Number(form.elements.stock.value), description: form.elements.description.value.trim(), is_active: currentlyEditing ? currentlyEditing.is_active : true, is_best_seller: form.elements.best_seller.checked };
    payload.image_urls = imageUrls;
    payload.image_url = imageUrls[0] || null;
    var saved = editingProductId
      ? await db.from("products").update(payload).eq("id", editingProductId)
      : await db.from("products").insert(payload);
    if (saved.error) return message("Produit non enregistré : " + saved.error.message);
    editingProductId = null; form.reset(); document.getElementById("form-title").textContent = "Ajouter un produit";
    document.getElementById("submit-btn").textContent = "Ajouter un produit";
    document.getElementById("cancel-edit").classList.add("is-hidden");
    clearImageDraft();
    await refresh(); setToast("Produit enregistré.");
  });
  imageInput.addEventListener("change", function () {
    var files = Array.from(imageInput.files || []);
    if (!files.length) return;
    var valid = files.every(function (file) {
      return ["image/jpeg", "image/png", "image/webp", "image/avif"].indexOf(file.type) !== -1 && file.size <= 5 * 1024 * 1024;
    });
    if (!valid) {
      imageInput.value = "";
      return message("Choisissez des images JPEG, PNG, WebP ou AVIF de 5 Mo maximum.", document.getElementById("form-error"));
    }
    files.forEach(function (file) {
      imageDraft.push({ file: file, objectUrl: URL.createObjectURL(file) });
    });
    imageInput.value = "";
    renderImageDraft();
  });
  imagePreviewList.addEventListener("click", function (event) {
    var remove = event.target.closest("[data-remove-product-image]");
    if (!remove) return;
    var removed = imageDraft.splice(Number(remove.dataset.removeProductImage), 1)[0];
    if (removed && removed.objectUrl) URL.revokeObjectURL(removed.objectUrl);
    renderImageDraft();
  });
  document.getElementById("product-list").addEventListener("click", async function (event) {
    var editor = event.target.closest("[data-edit-product]");
    if (editor) {
      var product = products.find(function (item) { return item.id === editor.dataset.editProduct; });
      if (!product) return;
      editingProductId = product.id;
      form.elements.name.value = product.name; form.elements.price.value = product.price;
      form.elements.promo.value = product.promo_price || ""; form.elements.promo_ends_at.value = localDateTime(product.promo_ends_at);
      form.elements.category.value = product.category_id || ""; form.elements.stock.value = product.stock;
      form.elements.description.value = product.description; form.elements.best_seller.checked = product.is_best_seller;
      editImageDraft(product);
      document.getElementById("form-title").textContent = "Modifier le produit";
      document.getElementById("submit-btn").textContent = "Enregistrer";
      document.getElementById("cancel-edit").classList.remove("is-hidden");
      form.scrollIntoView({ behavior: "smooth" });
      return;
    }
    var toggle = event.target.closest("[data-toggle-product]");
    if (toggle) {
      var productToToggle = products.find(function (item) { return item.id === toggle.dataset.toggleProduct; });
      if (!productToToggle) return;
      var nextActive = !productToToggle.is_active;
      if (!nextActive && !window.confirm("Désactiver ce produit ? Il ne sera plus visible dans la boutique.")) return;
      toggle.disabled = true;
      var visibilityUpdate = await db.from("products").update({ is_active: nextActive }).eq("id", productToToggle.id);
      if (visibilityUpdate.error) {
        toggle.disabled = false;
        return message("Impossible de modifier la disponibilité : " + visibilityUpdate.error.message);
      }
      await refresh(); return;
    }
    var stockButton = event.target.closest("[data-update-stock]");
    if (!stockButton) return;
    var stockInput = document.querySelector('[data-product-stock="' + stockButton.dataset.updateStock + '"]');
    var value = Number(stockInput.value);
    if (!stockInput.value.trim() || !Number.isInteger(value) || value < 0) return message("Le stock doit être un nombre entier positif ou nul.");
    var updated = await db.from("products").update({ stock: value }).eq("id", stockButton.dataset.updateStock);
    if (updated.error) return message("Stock non modifié : " + updated.error.message);
    await refresh();
  });
  document.getElementById("cancel-edit").onclick = function () {
    editingProductId = null; form.reset();
    clearImageDraft();
    document.getElementById("form-title").textContent = "Ajouter un produit";
    document.getElementById("submit-btn").textContent = "Ajouter un produit";
    document.getElementById("cancel-edit").classList.add("is-hidden");
  };
  if (search) {
    search.querySelector("input").addEventListener("input", renderProducts);
    search.addEventListener("click", function (event) {
      var button = event.target.closest("[data-product-filter]");
      if (!button) return;
      document.getElementById("product-status-filters").dataset.activeFilter = button.dataset.productFilter;
      renderProducts();
    });
  }
  await refresh();
}
async function gateAdmin() {
  if (!app.user || !app.profile || app.profile.role !== "admin") {
    await navigate(path("login.html")); return false;
  }
  var adminTop = document.querySelector(".admin-top");
  if (adminTop && !document.getElementById("admin-theme-toggle")) {
    var themeButton = document.createElement("button");
    themeButton.id = "admin-theme-toggle";
    themeButton.type = "button";
    themeButton.className = "admin-theme-toggle";
    themeButton.addEventListener("click", function () { savePreference("theme"); });
    adminTop.appendChild(themeButton);
    translatePage();
  }
  var logout = document.getElementById("admin-logout");
  if (logout) logout.onclick = async function () {
    var signedOut = await db.auth.signOut();
    if (signedOut.error) return message("Déconnexion impossible : " + signedOut.error.message);
    app.user = null; app.profile = null; app.favorites = []; app.cart = [];
    await navigate(path("index.html"));
  };
  return true;
}
async function initialize() {
  var cfg = window.GLOW_SUPABASE_CONFIG || {};
  if (!cfg.url || cfg.url.indexOf("YOUR_") === 0 || !cfg.anonKey || cfg.anonKey.indexOf("YOUR_") === 0) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="config-warning">Configurez SUPABASE_URL et SUPABASE_ANON_KEY dans js/supabase-config.js.</div>');
    return;
  }
  db = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  var recoveryHash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  var recoveryQuery = new URLSearchParams(window.location.search);
  app.passwordRecovery = recoveryHash.get("type") === "recovery" || recoveryQuery.get("type") === "recovery";
  db.auth.onAuthStateChange(function (event) {
    if (event === "PASSWORD_RECOVERY") app.passwordRecovery = true;
  });
  var session = await db.auth.getSession();
  if (session.error) return message("Supabase Auth : " + session.error.message);
  app.user = session.data.session && session.data.session.user || null;
  if (app.user && document.body.dataset.page !== "reset-password") {
    var profile = await loadOrCreateProfile(app.user.id);
    if (profile.error) return message("Impossible de charger le profil. Vérifiez la fonction ensure_my_profile dans Supabase. Détail : " + profile.error.message);
    app.profile = profile.data;
  }
}
async function navigate(url, replace) {
  try {
    var response = await fetch(url, { headers: { "X-Requested-With": "Glow-SPA" } });
    if (!response.ok) throw new Error("Page introuvable (" + response.status + ")");
    var markup = await response.text(), parsed = new DOMParser().parseFromString(markup, "text/html");
    var rootScript = parsed.querySelector('script:not([src])');
    var rootMatch = rootScript && rootScript.textContent.match(/window\.GLOW_ROOT\s*=\s*["']([^"']+)["']/);
    if (rootMatch) root = rootMatch[1];
    document.title = parsed.title;
    document.body.className = parsed.body.className;
    document.body.dataset.page = parsed.body.dataset.page || "";
    document.body.innerHTML = parsed.body.innerHTML;
    if (replace) history.replaceState({}, "", url); else history.pushState({}, "", url);
    await initializePage();
    if (new URL(url, window.location.href).hash) {
      var anchor = document.getElementById(decodeURIComponent(new URL(url, window.location.href).hash.slice(1)));
      if (anchor) anchor.scrollIntoView();
    } else window.scrollTo(0, 0);
  } catch (error) { message("Navigation impossible : " + error.message); }
}
function initializePage() {
  if (!db) return;
  mountChrome();
  setupMotion();
  updateCartBadge();
  var page = document.body.dataset.page;
  if (page === "home") return loadHome();
  if (page === "cart") return loadCart();
  if (page === "checkout") return loadCheckout();
  if (page === "signup") return initSignup();
  if (page === "login") return initLogin();
  if (page === "reset-password") return initResetPassword();
  if (page === "profile") return loadProfile();
  if (page === "favorites") return loadFavorites();
  if (page === "orders") return loadOrders(false);
  if (page.indexOf("admin") === 0 || page === "dashboard") return (async function () {
    if (!await gateAdmin()) return;
    if (page === "dashboard") { await loadDashboard(); await loadOrders(true); }
    if (page === "admin-orders") await loadOrders(true);
    if (page === "admin-products") await initProductsAdmin();
    if (page === "admin-clients") {
      var clients = await db.from("profiles").select("full_name,email,created_at").eq("role", "customer").order("created_at", { ascending: false });
      if (clients.error) message("Chargement des clientes impossible : " + clients.error.message);
      else document.getElementById("admin-clients").innerHTML = clients.data.map(function (c) {
        var name = c.full_name || "Cliente";
        var initials = name.trim().split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0).toUpperCase(); }).join("");
        return '<article class="client-card"><span class="client-avatar" aria-hidden="true">' + esc(initials) + '</span><div class="client-identity"><strong>' + esc(name) + '</strong><span>Compte cliente</span></div><a class="client-email" href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a><time datetime="' + esc(c.created_at) + '">Inscrite le ' + new Date(c.created_at).toLocaleDateString("fr-FR") + '</time></article>';
      }).join("") || '<p class="empty">Aucun compte cliente. Les clientes apparaissent après inscription vérifiée et création de leur profil Supabase.</p>';
    }
    if (page === "admin-messages") {
      var messages = await db.from("messages").select("name,email,phone,message,created_at").order("created_at", { ascending: false });
      if (messages.error) message("Chargement des messages impossible : " + messages.error.message);
      else document.getElementById("admin-messages").innerHTML = messages.data.map(function (item) {
        return '<article class="message-card"><header class="message-card-heading"><div><strong>' + esc(item.name) + '</strong><a href="mailto:' + esc(item.email) + '">' + esc(item.email) + '</a></div>' + (item.phone ? '<a class="message-phone" href="tel:' + esc(item.phone.replace(/[^\d+]/g, "")) + '">' + esc(item.phone) + '</a>' : "") + '</header><p class="message-text">' + esc(item.message) + '</p><footer><time datetime="' + esc(item.created_at) + '">' + new Date(item.created_at).toLocaleString("fr-FR") + '</time><a class="message-reply" href="' + esc(replyHref(item)) + '" target="_blank" rel="noopener noreferrer">Répondre</a></footer></article>';
      }).join("") || '<p class="empty">Aucun message reçu pour le moment.</p>';
    }
  })();
}
function setupMotion() {
  if (!document.querySelector(".scroll-progress")) {
    var progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);
  }

  if (window.matchMedia("(pointer: fine)").matches && !document.querySelector(".pointer-glow")) {
    var glow = document.createElement("div");
    glow.className = "pointer-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);
    document.addEventListener("pointermove", function (event) {
      if (event.pointerType && event.pointerType !== "mouse") return;
      glow.style.left = event.clientX + "px";
      glow.style.top = event.clientY + "px";
      glow.style.opacity = "1";
    }, { passive: true });
  }

  var header = document.querySelector(".site-header");
  var progress = document.querySelector(".scroll-progress");
  var update = function () {
    var limit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    var ratio = Math.min(Math.max(window.scrollY / limit, 0), 1);
    if (progress) progress.style.transform = "scaleX(" + ratio + ")";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
}
document.addEventListener("click", function (event) {
  var link = event.target.closest("a[href]");
  if (!link || link.target || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  var url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin || url.pathname === window.location.pathname && url.hash) return;
  event.preventDefault();
  navigate(url.href);
});
window.addEventListener("popstate", function () { navigate(window.location.href, true); });
document.addEventListener("DOMContentLoaded", function () {
  initialize().then(initializePage).catch(function (error) { message("Erreur Supabase : " + error.message); });
});

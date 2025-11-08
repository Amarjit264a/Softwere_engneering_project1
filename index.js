// ====== CONFIGURATION ======
const API_KEY = "f003f8ee54e04908848cfc68f2e7258a";

// ✅ Use a CORS-friendly proxy for NewsAPI (works even when deployed)
const PROXY_URL = "https://api.allorigins.win/raw?url=";
const BASE_URL = "https://newsapi.org/v2/everything?q=";

// ====== INITIAL LOAD ======
window.addEventListener("load", () => fetchNews("India"));

// Auto-refresh every hour
setInterval(() => fetchNews("India"), 3600000);

// ====== FETCH NEWS ======
async function fetchNews(query) {
  try {
    const apiUrl = `${BASE_URL}${encodeURIComponent(query)}&sortBy=publishedAt&apiKey=${API_KEY}`;
    const finalUrl = PROXY_URL + encodeURIComponent(apiUrl);

    const res = await fetch(finalUrl);
    const data = await res.json();

    if (data.articles && data.articles.length > 0) {
      data.articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
      bindData(data.articles);
    } else {
      document.getElementById("card-container").innerHTML = "<p>No results found.</p>";
    }
  } catch (error) {
    console.error("Error fetching news:", error);
    document.getElementById("card-container").innerHTML =
      "<p>⚠️ Failed to load news. Please try again later.</p>";
  }
}

function reload() {
  window.location.reload();
}

// ====== BIND NEWS DATA ======
function bindData(articles) {
  const container = document.getElementById("card-container");
  const template = document.getElementById("template-news-card");

  container.innerHTML = "";

  articles.forEach((article) => {
    if (!article.urlToImage) return;

    const clone = template.content.cloneNode(true);
    fillDataInCard(clone, article);
    container.appendChild(clone);
  });
}

function fillDataInCard(cardClone, article) {
  const newsImg = cardClone.querySelector("#news-img");
  const newsTitle = cardClone.querySelector("#news-title");
  const newsSource = cardClone.querySelector("#news-source");
  const newsDesc = cardClone.querySelector("#news-desc");

  // Set data
  newsImg.src = article.urlToImage;
  newsTitle.innerHTML = article.title;
  newsDesc.innerHTML = article.description || "No description available.";

  const date = new Date(article.publishedAt).toLocaleString("en-US", {
    timeZone: "Asia/Kolkata",
  });
  newsSource.innerHTML = `${article.source.name} · ${date}`;

  // ✅ Only image + title are clickable
  const openArticle = () => window.open(article.url, "_blank");
  newsImg.addEventListener("click", openArticle);
  newsTitle.addEventListener("click", openArticle);
}

// ====== SEARCH ======
const searchButton = document.getElementById("search-button");
const searchText = document.getElementById("search-text");

searchButton.addEventListener("click", () => {
  const query = searchText.value.trim();
  if (!query) return;
  fetchNews(query);
});

// ====== AUTHENTICATION ======
const authModal = document.getElementById("auth-modal");
const authTitle = document.getElementById("auth-title");
const authActionBtn = document.getElementById("auth-action");
const usernameInput = document.getElementById("auth-username");
const passwordInput = document.getElementById("auth-password");
const authSwitch = document.querySelector("#auth-switch .auth-link");
const userGreeting = document.getElementById("user-greeting");
const currentUserEl = document.getElementById("current-user");
const openAuthBtn = document.getElementById("open-auth");
const logoutButton = document.querySelector(".logout-button");
const closeAuth = document.querySelector(".auth-close");

let isLogin = true;

function toggleAuth() {
  authModal.classList.toggle("hidden");
  usernameInput.value = "";
  passwordInput.value = "";
}

openAuthBtn.addEventListener("click", toggleAuth);
closeAuth.addEventListener("click", toggleAuth);

authSwitch.addEventListener("click", () => {
  isLogin = !isLogin;
  authTitle.textContent = isLogin ? "Login" : "Register";
  authActionBtn.textContent = isLogin ? "Login" : "Register";
});

authActionBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    alert("Username and password are required.");
    return;
  }

  if (isLogin) {
    const storedUser = JSON.parse(localStorage.getItem(username));
    if (!storedUser || storedUser.password !== password) {
      alert("Invalid credentials.");
      return;
    }
    loginSuccess(username);
  } else {
    if (localStorage.getItem(username)) {
      alert("Username already exists.");
      return;
    }
    localStorage.setItem(username, JSON.stringify({ username, password }));
    loginSuccess(username);
  }

  toggleAuth();
});

function loginSuccess(username) {
  currentUserEl.textContent = username;
  userGreeting.classList.remove("hidden");
  openAuthBtn.classList.add("hidden");
}

logoutButton.addEventListener("click", () => {
  userGreeting.classList.add("hidden");
  openAuthBtn.classList.remove("hidden");
  currentUserEl.textContent = "";
});

// ====== COMMENTS (Add + Delete) ======
document.addEventListener("click", function (e) {
  // Add Comment
  if (e.target.classList.contains("comment-button")) {
    e.stopPropagation();
    const card = e.target.closest(".card");
    const input = card.querySelector(".comment-input");
    const commentList = card.querySelector(".comments-list");
    const text = input.value.trim();

    if (text) {
      const commentItem = document.createElement("div");
      commentItem.classList.add("comment-item");

      const commentText = document.createElement("span");
      commentText.textContent = text;

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "×";
      deleteBtn.classList.add("delete-comment");

      commentItem.appendChild(commentText);
      commentItem.appendChild(deleteBtn);
      commentList.appendChild(commentItem);

      input.value = "";
    }
  }

  // Delete Comment
  if (e.target.classList.contains("delete-comment")) {
    e.stopPropagation();
    e.target.closest(".comment-item").remove();
  }
});

// Prevent article open when typing comment
document.addEventListener("click", function (e) {
  if (
    e.target.classList.contains("comment-input") ||
    e.target.closest(".comment-box") ||
    e.target.closest(".comments-list")
  ) {
    e.stopPropagation();
  }
});

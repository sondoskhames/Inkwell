
const API = "https://jsonplaceholder.typicode.com";
const PAGE_SIZE = 9;

const state = {
  posts: [], 
  users: [], 
  visibleCount: PAGE_SIZE,
  search: "",
  author: "all",
  sort: "newest",
};

const $ = (id) => document.getElementById(id);

const menuBtn = $("menuBtn");
const menuIcon = $("menuIcon");
const mobileMenu = $("mobileMenu");
const themeBtn = $("themeBtn");
const searchInput = $("searchInput");
const authorSelect = $("authorSelect");
const sortSelect = $("sortSelect");
const resultCount = $("resultCount");
const clearFiltersBtn = $("clearFiltersBtn");
const cardsGrid = $("cardsGrid");
const emptyState = $("emptyState");
const errorState = $("errorState");
const retryBtn = $("retryBtn");
const loadMoreWrap = $("loadMoreWrap");
const loadMoreBtn = $("loadMoreBtn");
const statArticles = $("statArticles");
const statWriters = $("statWriters");
const modal = $("modal");
const modalClose = $("modalClose");
const modalCover = $("modalCover");
const modalMeta = $("modalMeta");
const modalTitle = $("modalTitle");
const modalBody = $("modalBody");
const modalComments = $("modalComments");
const newsletterForm = $("newsletterForm");
const emailInput = $("emailInput");
const newsletterMsg = $("newsletterMsg");


const COVER_GRADIENTS = [
  "bg-gradient-to-br from-[#E4572E] to-[#F2A65A]",
  "bg-gradient-to-br from-[#2E86AB] to-[#7FC8F8]",
  "bg-gradient-to-br from-[#3D9970] to-[#9BE7C4]",
  "bg-gradient-to-br from-[#6C4AB6] to-[#B9A6F2]",
  "bg-gradient-to-br from-[#D1495B] to-[#F6A6B2]",
];

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}


function getInitials(name) {
  return name.split(" ").slice(0, 2).map((word) => word[0]).join("");
}

function findWriter(userId) {
  return state.users.find((user) => user.id === userId);
}


function cardHTML(post) {
  const name = findWriter(post.userId)?.name ?? "Unknown writer";

  return `
    <article data-id="${post.id}" class="cursor-pointer overflow-hidden rounded-card border border-line bg-card transition hover:-translate-y-1 dark:border-night-line dark:bg-night-card">
  <div class="flex h-36 items-end p-5 ${COVER_GRADIENTS[post.id % 5]}">
    <span class="font-display text-3xl font-bold text-white">#${post.id}</span>
  </div>
  <div class="p-5">
    <p class="text-xs text-muted dark:text-night-muted">${name}</p>
    <h3 class="mt-2 font-display text-xl font-semibold">${capitalize(post.title)}</h3>
    <p class="mt-2 line-clamp-2 text-sm text-muted dark:text-night-muted">${post.body}</p>
  </div>
</article>
  `;
}


function skeletonHTML() {
  return `
    <div class="animate-pulse overflow-hidden rounded-card border border-line bg-card dark:border-night-line dark:bg-night-card">
      <div class="h-36 bg-line dark:bg-night-line"></div>
      <div class="space-y-3 p-5">
        <div class="h-3 w-1/3 rounded bg-line dark:bg-night-line"></div>
        <div class="h-5 w-4/5 rounded bg-line dark:bg-night-line"></div>
        <div class="h-3 w-full rounded bg-line dark:bg-night-line"></div>
      </div>
    </div>
  `;
}

function getList() {
  const term = state.search.trim().toLowerCase();

  const filtered = state.posts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(term) || post.body.toLowerCase().includes(term);
    const matchesAuthor = state.author === "all" || post.userId === Number(state.author);
    return matchesSearch && matchesAuthor;
  });

 
  const sorted = [...filtered];
  if (state.sort === "oldest") sorted.sort((a, b) => a.id - b.id);
  else if (state.sort === "az") sorted.sort((a, b) => a.title.localeCompare(b.title));
  else if (state.sort === "za") sorted.sort((a, b) => b.title.localeCompare(a.title));
  else sorted.sort((a, b) => b.id - a.id);
  return sorted;
}


function render() {
  if (state.posts.length === 0) return; 

  const list = getList();
  const visible = list.slice(0, state.visibleCount);

  cardsGrid.innerHTML = visible.map(cardHTML).join("");
  resultCount.textContent = `Showing ${visible.length} of ${list.length} articles`;
  emptyState.hidden = list.length > 0;
  loadMoreWrap.hidden = visible.length >= list.length;
  clearFiltersBtn.hidden = state.search.trim() === "" && state.author === "all";
}

function applyFilters() {
  state.visibleCount = PAGE_SIZE;
  render();
}



async function loadData() {
  
  errorState.hidden = true;
  emptyState.hidden = true;
  loadMoreWrap.hidden = true;
  clearFiltersBtn.hidden = true;
  resultCount.textContent = "Loading articles...";
  cardsGrid.innerHTML = skeletonHTML().repeat(6);

  try {
   
    const [posts, users] = await Promise.all([getJSON(`${API}/posts`), getJSON(`${API}/users`)]);
    state.posts = posts;
    state.users = users;

    statArticles.textContent = posts.length;
    statWriters.textContent = users.length;

  
    authorSelect.innerHTML =
      `<option value="all">All writers</option>` +
      users.map((user) => `<option value="${user.id}">${user.name}</option>`).join("");

    applyFilters();
  } catch (error) {
    console.error(error);
    cardsGrid.innerHTML = "";
    resultCount.textContent = "";
    errorState.hidden = false;
  }
}


function commentHTML(comment) {
  return `
    <div class="rounded-lg border border-line bg-paper p-4 dark:border-night-line dark:bg-night">
      <p class="text-xs font-semibold">${comment.email}</p>
      <p class="mt-1 text-sm text-muted dark:text-night-muted">${comment.body}</p>
    </div>
  `;
}

async function openModal(postId) {
  const post = state.posts.find((item) => item.id === postId);
  const writer = findWriter(post.userId);

  modalCover.className = `h-36 ${COVER_GRADIENTS[post.id % 5]}`;
  modalMeta.textContent = writer ? `${writer.name} · ${writer.email}` : "Unknown writer";
  modalTitle.textContent = capitalize(post.title);
  modalBody.textContent = post.body;
  modalComments.innerHTML = `<p class="text-sm text-muted dark:text-night-muted">Loading comments...</p>`;
  modal.hidden = false;

  try {
    const comments = await getJSON(`${API}/comments?postId=${postId}`);
    modalComments.innerHTML = comments.map(commentHTML).join("");
  } catch (error) {
    console.error(error);
    modalComments.innerHTML = `<p class="text-sm text-muted dark:text-night-muted">Could not load comments.</p>`;
  }
}

function closeModal() {
  modal.hidden = true;
}

function setMenu(open) {
  mobileMenu.hidden = !open;
  menuIcon.textContent = open ? "✕" : "☰";
  menuBtn.setAttribute("aria-expanded", String(open));
}
menuBtn.addEventListener("click", () => setMenu(mobileMenu.hidden));
mobileMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});


themeBtn.addEventListener("click", () => {
  const isDark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});


let searchTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = searchInput.value;
    applyFilters();
  }, 300);
});

authorSelect.addEventListener("change", () => {
  state.author = authorSelect.value;
  applyFilters();
});

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});

clearFiltersBtn.addEventListener("click", () => {
  state.search = "";
  state.author = "all";
  searchInput.value = "";
  authorSelect.value = "all";
  applyFilters();
});

loadMoreBtn.addEventListener("click", () => {
  state.visibleCount += PAGE_SIZE;
  render();
});

retryBtn.addEventListener("click", loadData);


cardsGrid.addEventListener("click", (event) => {
  const card = event.target.closest("article");
  if (card) openModal(Number(card.dataset.id));
});


modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});


newsletterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  newsletterMsg.textContent = isValid ? "✓ Thanks for subscribing!" : "✕ Please enter a valid email address.";
  if (isValid) emailInput.value = "";
});

loadData();
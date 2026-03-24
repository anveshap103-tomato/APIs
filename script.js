/* ==========================================================
   script.js — Public API Playground
   Modular async/await architecture with fetch()
   ========================================================== */

// ── Utility Helpers ──────────────────────────────────────

/**
 * Show a loading spinner inside a container element.
 */
function showLoading(container) {
  container.innerHTML = `
    <div class="spinner-wrapper">
      <div class="spinner"></div>
      <span>Loading…</span>
    </div>`;
}

/**
 * Show an error message inside a container element.
 */
function showError(container, message = 'Something went wrong. Please try again.') {
  container.innerHTML = `<div class="error-box">⚠️ ${message}</div>`;
}

/**
 * Flash a small toast notification at the bottom of the page.
 */
function showToast(text = 'Copied to clipboard!') {
  const toast = document.getElementById('toast');
  toast.textContent = text;
  toast.classList.remove('hidden');
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 2000);
}

// ── 1. Dog Finder ────────────────────────────────────────

const dogBody     = document.getElementById('dog-body');
const dogBtn      = document.getElementById('dog-btn');
const dogCopyBtn  = document.getElementById('dog-copy-btn');

let currentDogUrl = '';

/**
 * Fetch a random dog image from the Dog CEO API.
 * Parses breed name from the returned URL.
 */
async function fetchDog() {
  dogBtn.disabled = true;
  dogCopyBtn.classList.add('hidden');
  showLoading(dogBody);

  try {
    const res  = await fetch('https://dog.ceo/api/breeds/image/random');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    currentDogUrl = data.message;

    // Parse breed from URL: .../breeds/<breed>-<sub>/image.jpg
    const parts = currentDogUrl.split('/breeds/')[1]?.split('/')[0] || 'unknown';
    const breed = parts.replace('-', ' — '); // e.g. "hound-afghan" → "hound — afghan"

    dogBody.innerHTML = `
      <div class="dog-result">
        <img src="${currentDogUrl}" alt="Random dog — ${breed}" />
        <p class="dog-breed">${breed}</p>
      </div>`;

    dogCopyBtn.classList.remove('hidden');
  } catch (err) {
    showError(dogBody, err.message);
  } finally {
    dogBtn.disabled = false;
  }
}

dogBtn.addEventListener('click', fetchDog);

dogCopyBtn.addEventListener('click', async () => {
  if (!currentDogUrl) return;
  try {
    await navigator.clipboard.writeText(currentDogUrl);
    showToast('Image URL copied!');
  } catch {
    showToast('Copy failed — try manually.');
  }
});

// ── 2. Joke Generator ───────────────────────────────────

const jokeBody    = document.getElementById('joke-body');
const jokeBtn     = document.getElementById('joke-btn');
const jokeNextBtn = document.getElementById('joke-next-btn');

/**
 * Fetch a random joke with setup + punchline.
 */
async function fetchJoke() {
  jokeBtn.disabled = true;
  jokeNextBtn.classList.add('hidden');
  showLoading(jokeBody);

  try {
    const res  = await fetch('https://v2.jokeapi.dev/joke/Any?type=twopart');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.error) throw new Error(data.message);

    jokeBody.innerHTML = `
      <div class="joke-result">
        <p class="joke-setup">${data.setup}</p>
        <p class="joke-punchline">${data.delivery}</p>
      </div>`;

    jokeNextBtn.classList.remove('hidden');
  } catch (err) {
    showError(jokeBody, err.message);
  } finally {
    jokeBtn.disabled = false;
  }
}

jokeBtn.addEventListener('click', fetchJoke);
jokeNextBtn.addEventListener('click', fetchJoke);

// ── 3. Random User Profile ───────────────────────────────

const userBody = document.getElementById('user-body');
const userBtn  = document.getElementById('user-btn');

/**
 * Fetch a random user and display name, picture, email,
 * country, age, and phone.
 */
async function fetchUser() {
  userBtn.disabled = true;
  showLoading(userBody);

  try {
    const res  = await fetch('https://randomuser.me/api/');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const user = data.results[0];

    const fullName = `${user.name.title} ${user.name.first} ${user.name.last}`;

    userBody.innerHTML = `
      <div class="user-result">
        <img src="${user.picture.large}" alt="${fullName}" />
        <p class="user-name">${fullName}</p>
        <p class="user-detail"><span class="label">Email:</span> ${user.email}</p>
        <p class="user-detail"><span class="label">Country:</span> ${user.location.country}</p>
        <p class="user-detail"><span class="label">Age:</span> ${user.dob.age}</p>
        <p class="user-detail"><span class="label">Phone:</span> ${user.phone}</p>
      </div>`;
  } catch (err) {
    showError(userBody, err.message);
  } finally {
    userBtn.disabled = false;
  }
}

userBtn.addEventListener('click', fetchUser);

// ── 4. Data Explorer (JSONPlaceholder) ───────────────────

const dataBody       = document.getElementById('data-body');
const dataBtn        = document.getElementById('data-btn');
const togglePosts    = document.getElementById('toggle-posts');
const toggleComments = document.getElementById('toggle-comments');

let dataType = 'posts'; // 'posts' | 'comments'

// Toggle buttons
togglePosts.addEventListener('click', () => {
  dataType = 'posts';
  togglePosts.classList.add('active');
  toggleComments.classList.remove('active');
});

toggleComments.addEventListener('click', () => {
  dataType = 'comments';
  toggleComments.classList.add('active');
  togglePosts.classList.remove('active');
});

/**
 * Fetch posts or comments from JSONPlaceholder.
 * Limits to 5 items for readability.
 */
async function fetchData() {
  dataBtn.disabled = true;
  showLoading(dataBody);

  const url = dataType === 'posts'
    ? 'https://jsonplaceholder.typicode.com/posts?_limit=5'
    : 'https://jsonplaceholder.typicode.com/comments?_limit=5';

  try {
    const res  = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = await res.json();

    if (dataType === 'posts') {
      dataBody.innerHTML = `<div class="data-result">${items.map(p => `
        <div class="data-item">
          <p class="data-item__id">Post #${p.id}</p>
          <p class="data-item__title">${p.title}</p>
          <p class="data-item__body">${p.body}</p>
        </div>`).join('')}</div>`;
    } else {
      dataBody.innerHTML = `<div class="data-result">${items.map(c => `
        <div class="data-item">
          <p class="data-item__id">Comment #${c.id}</p>
          <p class="data-item__title">${c.name}</p>
          <p class="data-item__body">${c.body}</p>
        </div>`).join('')}</div>`;
    }
  } catch (err) {
    showError(dataBody, err.message);
  } finally {
    dataBtn.disabled = false;
  }
}

dataBtn.addEventListener('click', fetchData);

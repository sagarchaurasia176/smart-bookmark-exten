// Smart Bookmark Manager
let bookmarks = [];

// Load bookmarks from Chrome storage
function loadBookmarks() {
  chrome.storage.local.get(['bookmarks'], (result) => {
    bookmarks = result.bookmarks || [];
    displayBookmarks(bookmarks);
  });
}

// Save bookmarks to Chrome storage
function saveBookmarks() {
  chrome.storage.local.set({ bookmarks }, () => {
    console.log('Bookmarks saved');
  });
}

// Display bookmarks
function displayBookmarks(bookmarksToDisplay) {
  const grid = document.getElementById('bookmarkGrid');
  const emptyState = document.getElementById('emptyState');
  
  grid.innerHTML = '';
  
  if (bookmarksToDisplay.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  
  emptyState.classList.add('hidden');
  
  bookmarksToDisplay.forEach((bookmark, index) => {
    const card = document.createElement('div');
    card.className = 'bg-slate-300 rounded-lg text-white p-6 hover:bg-slate-300 transition border border-slate-600 relative group';
    
    card.innerHTML = `
      <div class="flex justify-between items-start mb-2">
        <h3 class="text-xl font-bold text-black pr-8">${escapeHtml(bookmark.title)}</h3>
        <button 
          onclick="deleteBookmark(${index})" 
          class="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition absolute top-4 right-4">
          ✕
        </button>
      </div>
      <p class="text-black text-sm mb-4 break-all font-bold">${escapeHtml(bookmark.url)}</p>
      <a 
        href="${escapeHtml(bookmark.url)}" 
        target="_blank"
        class="text-black hover:text-gray-700 inline-flex items-center font-bold">
        Visit →
      </a>
    `;
    
    grid.appendChild(card);
  });
}

// Add new bookmark
document.getElementById('bookmarkForm').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const title = document.getElementById('bookmarkTitle').value.trim();
  const url = document.getElementById('bookmarkUrl').value.trim();
  
  if (title && url) {
    bookmarks.unshift({ title, url, createdAt: Date.now() });
    saveBookmarks();
    displayBookmarks(bookmarks);
    
    // Clear form
    document.getElementById('bookmarkTitle').value = '';
    document.getElementById('bookmarkUrl').value = '';
  }
});

// Delete bookmark
function deleteBookmark(index) {
  if (confirm('Delete this bookmark?')) {
    bookmarks.splice(index, 1);
    saveBookmarks();
    displayBookmarks(bookmarks);
  }
}

// Search bookmarks
document.getElementById('searchInput').addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  
  if (!query) {
    displayBookmarks(bookmarks);
    return;
  }
  
  const filtered = bookmarks.filter(bookmark => 
    bookmark.title.toLowerCase().includes(query) || 
    bookmark.url.toLowerCase().includes(query)
  );
  
  displayBookmarks(filtered);
});

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize
loadBookmarks();

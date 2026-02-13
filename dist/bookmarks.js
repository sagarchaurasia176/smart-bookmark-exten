// Bookmarks Viewer
let bookmarks = [];

// Load bookmarks from Chrome storage
function loadBookmarks() {
  chrome.storage.local.get(["bookmarks"], (result) => {
    bookmarks = result.bookmarks || [];
    updateStats();
    displayBookmarks(bookmarks);
  });
}

// Update statistics
function updateStats() {
  const totalCount = document.getElementById("totalCount");
  const weekCount = document.getElementById("weekCount");
  const recentDate = document.getElementById("recentDate");

  totalCount.textContent = bookmarks.length;

  // Count bookmarks from last 7 days
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentBookmarks = bookmarks.filter((b) => b.createdAt > weekAgo);
  weekCount.textContent = recentBookmarks.length;

  // Show most recent date
  if (bookmarks.length > 0) {
    const mostRecent = Math.max(...bookmarks.map((b) => b.createdAt));
    const date = new Date(mostRecent);
    recentDate.textContent = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
}

// Display bookmarks
function displayBookmarks(bookmarksToDisplay) {
  const list = document.getElementById("bookmarkList");
  const emptyState = document.getElementById("emptyState");

  list.innerHTML = "";

  if (bookmarksToDisplay.length === 0) {
    emptyState.classList.remove("hidden");
    list.classList.add("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  list.classList.remove("hidden");

  bookmarksToDisplay.forEach((bookmark, index) => {
    const item = document.createElement("div");
    item.className = "bookmark-card";
    item.style.cssText = `
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
      padding: 1.25rem;
      transition: var(--transition);
      box-shadow: var(--shadow-sm);
      position: relative;
    `;

    const date = new Date(bookmark.createdAt);
    const formattedDate = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    item.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: start; gap: 1rem;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem; flex-wrap: wrap;">
            <h3 style="font-size: 1.0625rem; font-weight: 600; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; min-width: 0;">${escapeHtml(bookmark.title)}</h3>
            <span style="font-size: 0.75rem; color: var(--text-secondary); white-space: nowrap;">${formattedDate}</span>
          </div>
          <p style="font-size: 0.8125rem; color: var(--text-secondary); margin-bottom: 1rem; word-break: break-all; line-height: 1.5;">${escapeHtml(bookmark.url)}</p>
          <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
            <a 
              href="${escapeHtml(bookmark.url)}" 
              target="_blank"
              style="color: var(--primary-color); text-decoration: none; display: inline-flex; align-items: center; gap: 0.375rem; font-size: 0.875rem; font-weight: 600; transition: var(--transition);"
              onmouseover="this.style.color='var(--primary-hover)'"
              onmouseout="this.style.color='var(--primary-color)'">
              🔗 Visit Link
            </a>
            <button 
              onclick="copyToClipboard('${escapeHtml(bookmark.url)}')"
              style="background: none; border: none; color: var(--text-secondary); cursor: pointer; display: inline-flex; align-items: center; gap: 0.375rem; font-size: 0.875rem; font-weight: 600; padding: 0; transition: var(--transition);"
              onmouseover="this.style.color='var(--text-primary)'"
              onmouseout="this.style.color='var(--text-secondary)'">
              📋 Copy URL
            </button>
          </div>
        </div>
        <button 
          onclick="deleteBookmark(${bookmarks.indexOf(bookmark)})" 
          class="delete-btn"
          style="background: none; border: none; color: #dc2626; cursor: pointer; font-size: 1.25rem; padding: 0.25rem; opacity: 0; transition: var(--transition); flex-shrink: 0; line-height: 1;"
          onmouseover="this.style.opacity='1'; this.style.transform='scale(1.1)'"
          onmouseout="this.style.opacity='0.7'; this.style.transform='scale(1)'">
          ✕
        </button>
      </div>
    `;

    // Show delete button on card hover
    item.addEventListener("mouseenter", () => {
      const deleteBtn = item.querySelector(".delete-btn");
      deleteBtn.style.opacity = "0.7";
    });

    item.addEventListener("mouseleave", () => {
      const deleteBtn = item.querySelector(".delete-btn");
      deleteBtn.style.opacity = "0";
    });

    list.appendChild(item);
  });
}

// Delete bookmark
function deleteBookmark(index) {
  if (confirm("Are you sure you want to delete this bookmark?")) {
    bookmarks.splice(index, 1);
    chrome.storage.local.set({ bookmarks }, () => {
      updateStats();
      displayBookmarks(bookmarks);
    });
  }
}

// Copy to clipboard
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    // Show temporary feedback
    const btn = event.target.closest("button");
    const originalText = btn.innerHTML;
    btn.innerHTML = "✓ Copied!";
    btn.classList.add("text-green-400");
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.classList.remove("text-green-400");
    }, 2000);
  });
}

// Search bookmarks
document.getElementById("searchInput").addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase();
  filterAndSort(query);
});

// Sort bookmarks
document.getElementById("sortSelect").addEventListener("change", () => {
  const query = document.getElementById("searchInput").value.toLowerCase();
  filterAndSort(query);
});

// Filter and sort
function filterAndSort(query = "") {
  let filtered = bookmarks;

  // Filter by search query
  if (query) {
    filtered = bookmarks.filter(
      (bookmark) =>
        bookmark.title.toLowerCase().includes(query) ||
        bookmark.url.toLowerCase().includes(query),
    );
  }

  // Sort
  const sortBy = document.getElementById("sortSelect").value;
  filtered = [...filtered];

  switch (sortBy) {
    case "newest":
      filtered.sort((a, b) => b.createdAt - a.createdAt);
      break;
    case "oldest":
      filtered.sort((a, b) => a.createdAt - b.createdAt);
      break;
    case "title":
      filtered.sort((a, b) => a.title.localeCompare(b.title));
      break;
  }

  displayBookmarks(filtered);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Initialize
loadBookmarks();

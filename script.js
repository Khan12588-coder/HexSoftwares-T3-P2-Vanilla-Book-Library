// State
let books = JSON.parse(localStorage.getItem('books')) || [];
let borrowHistory = JSON.parse(localStorage.getItem('borrowHistory')) || [];

// DOM Elements
const bookForm = document.getElementById('book-form');
const bookList = document.getElementById('book-list');
const historyList = document.getElementById('history-list');
const searchInput = document.getElementById('search');
const categoryFilter = document.getElementById('filter-category');
const navBtns = document.querySelectorAll('.nav-btn');
const libraryView = document.getElementById('library-view');
const historyView = document.getElementById('history-view');

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderBooks();
  renderHistory();
});

// Navigation
navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    navBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.view;
    libraryView.classList.toggle('hidden', view !== 'library');
    historyView.classList.toggle('hidden', view !== 'history');
  });
});

// Form Submit
bookForm.addEventListener('submit', e => {
  e.preventDefault();
  const newBook = {
    id: Date.now().toString(),
    title: document.getElementById('title').value.trim(),
    author: document.getElementById('author').value.trim(),
    category: document.getElementById('category').value,
    isAvailable: true
  };
  books.push(newBook);
  saveData();
  bookForm.reset();
  renderBooks();
  alert('✅ Book added successfully!');
});

// Search & Filter
searchInput.addEventListener('input', filterAndRenderBooks);
categoryFilter.addEventListener('change', filterAndRenderBooks);

function filterAndRenderBooks() {
  const query = searchInput.value.toLowerCase();
  const cat = categoryFilter.value;
  const filtered = books.filter(b => {
    const matchSearch = b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query);
    const matchCat = cat === 'all' || b.category === cat;
    return matchSearch && matchCat;
  });
  renderBooks(filtered);
}

// Render Books
function renderBooks(data = books) {
  bookList.innerHTML = '';
  if (data.length === 0) {
    bookList.innerHTML = '<p class="empty-msg">No books found. Add one above!</p>';
    return;
  }
  data.forEach(book => {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
      <h3>${book.title}</h3>
      <p>by ${book.author}</p>
      <span class="badge">${book.category}</span>
      <p>Status: <strong>${book.isAvailable ? 'Available' : 'Borrowed'}</strong></p>
      <div class="book-actions">
        <button class="borrow-btn" onclick="borrowBook('${book.id}')" ${!book.isAvailable ? 'disabled' : ''}>
          ${book.isAvailable ? 'Borrow' : 'Borrowed'}
        </button>
        <button class="delete-btn" onclick="deleteBook('${book.id}')">Delete</button>
      </div>
    `;
    bookList.appendChild(card);
  });
}

// Borrow
function borrowBook(id) {
  const book = books.find(b => b.id === id);
  if (!book || !book.isAvailable) return;
  const name = prompt('Enter your name to borrow:');
  if (!name?.trim()) return;

  book.isAvailable = false;
  borrowHistory.unshift({
    id: Date.now().toString(),
    bookId: id,
    title: book.title,
    borrower: name.trim(),
    borrowDate: new Date().toLocaleDateString(),
    returnDate: null,
    status: 'Borrowed'
  });
  saveData();
  renderBooks();
  renderHistory();
  alert('📖 Book borrowed!');
}

// Return
function returnBook(historyId) {
  const record = borrowHistory.find(h => h.id === historyId);
  if (!record || record.status !== 'Borrowed') return;

  record.status = 'Returned';
  record.returnDate = new Date().toLocaleDateString();
  const book = books.find(b => b.id === record.bookId);
  if (book) book.isAvailable = true;

  saveData();
  renderBooks();
  renderHistory();
}

// Delete
function deleteBook(id) {
  if (!confirm('Delete this book and its borrowing records?')) return;
  books = books.filter(b => b.id !== id);
  borrowHistory = borrowHistory.filter(h => h.bookId !== id);
  saveData();
  renderBooks();
  renderHistory();
}

// Render History
function renderHistory() {
  historyList.innerHTML = '';
  if (borrowHistory.length === 0) {
    historyList.innerHTML = '<p class="empty-msg">No borrowing history yet.</p>';
    return;
  }
  borrowHistory.forEach(r => {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
      <div>
        <strong>${r.title}</strong><br>
        Borrowed by: ${r.borrower}<br>
        ${r.borrowDate} → ${r.returnDate || 'Not returned'}
      </div>
      <div style="display:flex;align-items:center;gap:0.5rem;">
        <span class="status ${r.status.toLowerCase()}">${r.status}</span>
        ${r.status === 'Borrowed' ? `<button class="return-btn" onclick="returnBook('${r.id}')">Return</button>` : ''}
      </div>
    `;
    historyList.appendChild(item);
  });
}

// Save to LocalStorage
function saveData() {
  localStorage.setItem('books', JSON.stringify(books));
  localStorage.setItem('borrowHistory', JSON.stringify(borrowHistory));
}

// Expose for inline onclick
window.borrowBook = borrowBook;
window.returnBook = returnBook;
window.deleteBook = deleteBook;
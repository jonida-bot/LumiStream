
const STORAGE_KEYS = {
  theme:             'cv_theme',
  authUser:          'cv_auth_user',
  readNotifications: 'cv_read_notifs',
  lastSeen:          'cv_last_seen'
};

const App = {
  movies:            [],
  reviews:           [],
  currentUser:       null,
  filtered:          [],
  genre:             'All',
  sort:              'default',
  query:             '',
  heroIdx:           0,
  favorites:         [],
  watchlist:         [],
  helpfulVotes:      {},
  readNotifications: JSON.parse(localStorage.getItem(STORAGE_KEYS.readNotifications) || '[]'),
  notifications:     []
};

let searchTimer;
let heroTimer;
window.selectedRating = 0;

function getLoggedInUser() {
  const saved = localStorage.getItem(STORAGE_KEYS.authUser);
  if (!saved) return null;
  try { return JSON.parse(saved); } catch { return null; }
}

function getToken() {
  const user = getLoggedInUser();
  return user ? user.token : null;
}

function setupAjaxAuth() {
  const token = getToken();
  if (token) {
    $.ajaxSetup({ headers: { 'Authorization': 'Bearer ' + token } });
  }
}

function persistCurrentUser() {
  if (App.currentUser) localStorage.setItem(STORAGE_KEYS.authUser, JSON.stringify(App.currentUser));
}

function persistReadNotifications() {
  localStorage.setItem(STORAGE_KEYS.readNotifications, JSON.stringify(App.readNotifications));
}

$(document).ready(function () {
  initTheme();
  initSidebar();
  initSearch();
  initNotifications();
  App.currentUser = getLoggedInUser();
  setupAjaxAuth();
  loadData();
  UIRenderer.initStarPicker();
});

$(document).ajaxError(function (event, jqXHR, settings) {
  if (jqXHR.status === 401 && !settings.url.includes('/api/auth/')) {
    localStorage.removeItem(STORAGE_KEYS.authUser);
    App.currentUser = null;
    window.location.href = 'login.html';
  }
});

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  $(document).on('click', '.dark-mode-toggle', function () {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
  });
}

function loadData() {
  showLoading(true);
  const page = getPage();

  if (page === 'login') {
    if (App.currentUser) { window.location.href = 'index.html'; return; }
    renderLoginPage();
    showLoading(false);
    return;
  }

  if (!App.currentUser) { window.location.href = 'login.html'; return; }

  const userId = App.currentUser.id;

  Promise.all([
    $.ajax({ url: '/api/movies' }),
    $.ajax({ url: '/api/reviews' }),
    $.ajax({ url: '/api/favorites/user/' + userId }),
    $.ajax({ url: '/api/watchlist/user/' + userId }),
    $.ajax({ url: '/api/reviews/votes/' + userId })
  ]).then(function (results) {
    App.movies    = results[0];
    App.reviews   = results[1];
    App.favorites = results[2];
    App.watchlist = results[3];

    var votedIds = results[4];
    App.helpfulVotes = {};
    votedIds.forEach(function (rid) {
      App.helpfulVotes[userId + '_' + rid] = true;
    });

    App.filtered = App.movies.slice();
    syncHeaderUser();
    buildNotifications();
    renderNotificationsUI();
    hydratePage();
    showLoading(false);
  }).catch(function (error) {
    console.error('Failed to load data:', error);
    showError('Failed to initialize LumiStream. Please refresh the page.');
    showLoading(false);
  });
}

function normalizeRatingValue(value) { return MovieService.normalizeRatingValue(value); }
function normalizeMovie(movie)       { return MovieService.normalizeMovie(movie); }
function normalizeReview(review)     { return MovieService.normalizeReview(review); }

function hydratePage() {
  const page = getPage();
  if      (page === 'home')    renderHome();
  else if (page === 'catalog') { renderCatalog(); initFilters(); }
  else if (page === 'details') renderDetails();
  else if (page === 'profile') renderProfile();
  else if (page === 'reviews') renderReviewsPage();
}

function getPage() {
  const el = document.querySelector('.main-content');
  return el ? el.dataset.page : 'home';
}

function formatRating(rating) { return UIRenderer.formatRating(rating); }

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function computeMovieStats(movieId) {
  const movie   = App.movies.find(m => m.id === movieId);
  const reviews = App.reviews.filter(r => r.movieId === movieId);
  const avgRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : (movie?.rating || 0);
  return {
    reviewCount: reviews.length || movie?.reviewCount || 0,
    avgRating:   Number(avgRating.toFixed(1))
  };
}

function cardOptions() {
  return {
    favorites: App.favorites,
    watchlist:  App.watchlist,
    getStats:   computeMovieStats
  };
}

function cardHTML(m)             { return UIRenderer.renderMovieCard(m, cardOptions()); }
function renderStarDisplay(s, r) { UIRenderer.renderStarDisplayInDOM(s, r); }
function renderSection(sel, ms)  { UIRenderer.renderSectionCards(sel, ms, cardOptions()); }
function renderGrid(movies)      { UIRenderer.renderGridCards(movies, cardOptions()); }

function renderHome() {
  renderHero();
  renderStats();
  renderSection('#trending-movies', App.movies.filter(m => m.trending));
  renderSection('#top-rated-movies',
    App.movies.slice().sort((a, b) =>
      computeMovieStats(b.id).avgRating - computeMovieStats(a.id).avgRating
    ).slice(0, 6)
  );
  renderSection('#recent-movies',
    App.movies.slice().sort((a, b) =>
      new Date(b.dateAdded) - new Date(a.dateAdded)
    ).slice(0, 6)
  );
  startHeroRotation();
}

function renderHero() {
  const trending = App.movies.filter(m => m.trending);
  if (!trending.length) return;
  const m     = trending[App.heroIdx % trending.length];
  const stats = computeMovieStats(m.id);
  const $h    = $('#hero-banner');
  $h.css('background-image', `url(${m.backdrop})`);
  $h.find('.hero-badge').html(`<i class="fa-solid fa-fire"></i> Trending #${(App.heroIdx % trending.length) + 1}`);
  $h.find('.hero-title').text(m.title);
  $h.find('.hero-meta').html(
    `<span>${m.year}</span><span class="dot"></span>` +
    `<span>${m.duration}</span><span class="dot"></span>` +
    `<span><i class="fa-solid fa-star"></i>${formatRating(stats.avgRating)}</span>`
  );
  $h.find('.hero-description').text(m.description);
  $h.find('.hero-actions .btn-primary').attr('onclick', `goTo('movie-details.html?id=${m.id}')`);
  $h.find('.hero-actions .btn-outline').attr('onclick', `heroAddWatchlist(${m.id})`);
}

function heroAddWatchlist(movieId) {
  if (!App.watchlist.includes(movieId)) toggleWL(movieId);
  else toast('Already in your watchlist', 'info');
}

function startHeroRotation() {
  const trending = App.movies.filter(m => m.trending);
  if (!trending.length) return;
  clearInterval(heroTimer);
  heroTimer = setInterval(function () {
    App.heroIdx = (App.heroIdx + 1) % trending.length;
    $('#hero-banner').css('opacity', '0');
    setTimeout(function () { renderHero(); $('#hero-banner').css('opacity', '1'); }, 300);
  }, 6000);
}

function renderStats() {
  const totalReviews = App.reviews.length;
  const avgRating = totalReviews
    ? (App.reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
    : (App.movies.reduce((sum, m) => sum + m.rating, 0) / Math.max(App.movies.length, 1)).toFixed(1);
  $('#stat-total').text(App.movies.length);
  $('#stat-rating').text(formatRating(avgRating));
  $('#stat-genres').text(new Set(App.movies.flatMap(x => x.genre)).size);
  $('#stat-reviews').text(totalReviews.toLocaleString());
}

function renderCatalog() { renderGrid(App.movies); }

function initSearch() {
  $(document).on('input', '#search-input', function () {
    clearTimeout(searchTimer);
    const q = $(this).val();
    searchTimer = setTimeout(function () {
      App.query = q;
      const page = getPage();
      if (page === 'catalog')  applyFilters();
      if (page === 'reviews')  renderReviewsPage();
      if (page === 'home')     renderHomeSearch(q);
    }, 200);
  });
}

function renderHomeSearch(query) {
  const $results  = $('#home-search-results');
  const $sections = $('.home-sections');

  if (!query.trim()) {
    $results.hide();
    $sections.show();
    return;
  }

  const movies = Filters.searchMovies(App.movies, query);
  $sections.hide();
  $results.show();

  const $grid  = $results.find('.movie-grid').empty();
  const $count = $results.find('.home-search-count');
  $count.text(
    movies.length
      ? movies.length + ' result' + (movies.length !== 1 ? 's' : '') + ' for "' + query.trim() + '"'
      : 'No results for "' + query.trim() + '"'
  );

  if (!movies.length) {
    $grid.html(
      '<div class="no-results" style="grid-column:1/-1">' +
        '<div class="icon"><i class="fa-solid fa-film"></i></div>' +
        '<p>No movies found matching <strong>"' + query.trim() + '"</strong></p>' +
      '</div>'
    );
    return;
  }

  $.each(movies, function (i, m) {
    $grid.append(UIRenderer.renderMovieCard(m, cardOptions()));
  });
}

function initFilters() {
  Filters.buildGenrePills(App.movies);

  $(document).off('click.genrePills').on('click.genrePills', '.genre-pill', function () {
    $('.genre-pill').removeClass('active');
    $(this).addClass('active');
    App.genre = $(this).data('genre');
    applyFilters();
  });

  $('#sort-select').off('change').on('change', function () {
    App.sort = $(this).val();
    applyFilters();
  });
}

function buildGenrePills() { Filters.buildGenrePills(App.movies); }

function applyFilters() {
  const movies = Filters.applyAll(App.movies, App.query, App.genre, App.sort, computeMovieStats);
  App.filtered = movies;
  renderGrid(movies);
}

function renderDetails() {
  const id    = parseInt(new URLSearchParams(window.location.search).get('id'));
  const movie = App.movies.find(m => m.id === id);
  if (!movie) { showError('Movie not found.'); return; }

  const stats = computeMovieStats(movie.id);

  $('#detail-backdrop').css('background-image', `url(${movie.backdrop})`);
  $('#detail-poster').attr('src', movie.poster);
  $('#detail-title').text(movie.title);
  $('#detail-meta').html(
    `<span><i class="fa-solid fa-calendar"></i> ${movie.year}</span><span class="dot"></span>` +
    `<span><i class="fa-solid fa-clock"></i> ${movie.duration}</span><span class="dot"></span>` +
    `<span><i class="fa-solid fa-video"></i> ${movie.director}</span><span class="dot"></span>` +
    movie.genre.map(g => `<span class="genre-tag">${g}</span>`).join('')
  );
  $('#detail-rating-value').text(formatRating(stats.avgRating));
  $('#detail-rating-count').text(`${stats.reviewCount} review${stats.reviewCount !== 1 ? 's' : ''}`);
  $('#detail-description').text(movie.description);
  $('#detail-cast').html(movie.cast.map(c => `<span class="cast-chip">${c}</span>`).join(''));
  updateDetailButtons(movie.id);
  renderStarDisplay('#detail-stars', stats.avgRating);
  renderReviews(movie.id);
}

function renderReviews(movieId) {
  const reviews = App.reviews
    .filter(r => r.movieId === movieId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const $list = $('#reviews-list').empty();

  if (!reviews.length) {
    $list.html('<p style="text-align:center;color:var(--text-muted);padding:24px;font-size:14px;">No reviews yet. Be the first to review!</p>');
    return;
  }

  reviews.forEach(function (r) {
    const isOwn = App.currentUser && r.userId === App.currentUser.id;
    const voteKey = App.currentUser ? `${App.currentUser.id}_${r.id}` : '';
    const voted = App.helpfulVotes[voteKey] || false;
    const stars = UIRenderer.renderStarsHTML(r.rating);

    let commentsHTML = '';
    (r.comments || []).forEach(function (c) {
      commentsHTML +=
        `<div class="comment-item">
          <div class="comment-header">
            <span class="comment-author">${c.username}</span>
            <span class="comment-date">${formatDate(c.date)}</span>
          </div>
          <div class="comment-text">${c.text}</div>
        </div>`;
    });

    $list.append(`
      <div class="review-card" data-review-id="${r.id}">
        <div class="review-header">
          <div class="reviewer-info">
            <div class="reviewer-avatar">${r.avatar}</div>
            <div>
              <div class="reviewer-name">${r.username}</div>
              <div class="reviewer-date">${formatDate(r.date)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <div class="review-stars">${stars}</div>
            <span class="review-rating-badge">${formatRating(r.rating)}</span>
            ${isOwn ? `<div class="review-edit-actions">
              <button class="edit-btn" onclick="editReview(${r.id})"><i class="fa-solid fa-pen"></i> Edit</button>
              <button class="delete-btn" onclick="deleteReview(${r.id})"><i class="fa-solid fa-trash"></i> Delete</button>
            </div>` : ''}
          </div>
        </div>
        <div class="review-title">${r.title}</div>
        <div class="review-text">${r.text}</div>
        <div class="review-actions">
          <button class="helpful-btn ${voted ? 'voted' : ''}" onclick="voteHelpful(${r.id},this)">
            <i class="fa-solid fa-thumbs-up"></i> Helpful
             <span class="helpful-count">${r.helpful || 0}</span>
              </button>
          <span class="comment-toggle" onclick="toggleComments(this)">
            <i class="fa-solid fa-comment"></i>
            ${(r.comments || []).length} comment${(r.comments || []).length !== 1 ? 's' : ''}
          </span>
        </div>
        <div class="comments-list">
          ${commentsHTML}
          <div class="comment-form">
            <input type="text" placeholder="Write a comment..." id="comment-input-${r.id}">
            <button onclick="addComment(${r.id})"><i class="fa-solid fa-paper-plane"></i></button>
          </div>
        </div>
      </div>
    `);
  });
}

function submitReview() {
  const movieId = parseInt(new URLSearchParams(window.location.search).get('id'));
  const rating  = window.selectedRating || 0;
  const title   = $('#review-title').val().trim();
  const text    = $('#review-text').val().trim();

  if (!rating)  { toast('Please select a rating (move the slider)', 'error'); return; }
  if (!title)   { toast('Please enter a review title', 'error'); return; }
  if (!text)    { toast('Please write your review', 'error'); return; }

  $.ajax({
    url: '/api/reviews',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({ movieId: movieId, rating: rating, title: title, text: text }),
    success: function (review) {
      App.reviews.unshift(review);

      window.selectedRating = 0;
      $('#sp-fg').css('width', '0%');
      $('#selected-rating').text('0');
      $('#rating-label').text('');
      $('#star-picker').attr('aria-valuenow', 0);
      $('#review-title').val('');
      $('#review-text').val('');

      renderReviews(movieId);
      updateMovieDetailsHeader(movieId);
      renderStats();
      toast('Review submitted successfully!', 'success');
    },
    error: function (xhr) {
      var msg = xhr.responseJSON ? xhr.responseJSON.message : 'Failed to submit review';
      toast(msg, 'error');
    }
  });
}

function updateMovieDetailsHeader(movieId) {
  if (getPage() !== 'details') return;
  const stats = computeMovieStats(movieId);
  $('#detail-rating-value').text(formatRating(stats.avgRating));
  $('#detail-rating-count').text(`${stats.reviewCount} review${stats.reviewCount !== 1 ? 's' : ''}`);
  renderStarDisplay('#detail-stars', stats.avgRating);
}

function editReview(reviewId) {
  const review = App.reviews.find(r => r.id === reviewId);
  if (!review) return;
  const $card = $(`.review-card[data-review-id="${reviewId}"]`);
  $card.find('.review-title').html(
    `<input type="text" class="edit-title" value="${review.title}"
      style="width:100%;padding:10px 14px;border:1px solid var(--border);border-radius:10px;
             background:var(--bg-input);color:var(--text-main);font-size:15px;font-weight:600;">`
  );
  $card.find('.review-text').html(
    `<textarea class="edit-text"
      style="width:100%;padding:10px 14px;border:1px solid var(--border);border-radius:10px;
             background:var(--bg-input);color:var(--text-main);font-size:14px;min-height:90px;line-height:1.6;">${review.text}</textarea>`
  );
  $card.find('.edit-btn').html('<i class="fa-solid fa-check"></i> Save').attr('onclick', `saveReview(${reviewId})`);
}

function saveReview(reviewId) {
  const review = App.reviews.find(r => r.id === reviewId);
  if (!review) return;
  const $card    = $(`.review-card[data-review-id="${reviewId}"]`);
  const newTitle = $card.find('.edit-title').val().trim();
  const newText  = $card.find('.edit-text').val().trim();
  if (!newTitle || !newText) { toast('Title and text cannot be empty', 'error'); return; }

  $.ajax({
    url: '/api/reviews/' + reviewId,
    method: 'PUT',
    contentType: 'application/json',
    data: JSON.stringify({ rating: review.rating, title: newTitle, text: newText }),
    success: function (updatedReview) {
      const idx = App.reviews.findIndex(r => r.id === reviewId);
      if (idx > -1) App.reviews[idx] = updatedReview;
      renderReviews(parseInt(new URLSearchParams(window.location.search).get('id')));
      toast('Review updated!', 'success');
    },
    error: function (xhr) {
      var msg = xhr.responseJSON ? xhr.responseJSON.message : 'Failed to update review';
      toast(msg, 'error');
    }
  });
}

function deleteReview(reviewId) {
  if (!confirm('Are you sure you want to delete this review?')) return;

  $.ajax({
    url: '/api/reviews/' + reviewId,
    method: 'DELETE',
    success: function () {
      const review = App.reviews.find(r => r.id === reviewId);
      App.reviews = App.reviews.filter(r => r.id !== reviewId);
      const movieId = review ? review.movieId : parseInt(new URLSearchParams(window.location.search).get('id'));
      renderReviews(movieId);
      updateMovieDetailsHeader(movieId);
      renderStats();
      toast('Review deleted', 'info');
    },
    error: function () {
      toast('Failed to delete review', 'error');
    }
  });
}

function voteHelpful(reviewId, btn) {
  if (!App.currentUser) {
    toast('Please login first', 'error');
    return;
  }

  $.ajax({
    url: '/api/reviews/' + reviewId + '/helpful',
    method: 'POST',
    success: function (response) {
      const voteKey = App.currentUser.id + '_' + reviewId;
      if (response.voted) {
        App.helpfulVotes[voteKey] = true;
      } else {
        delete App.helpfulVotes[voteKey];
      }

      const review = App.reviews.find(r => r.id === reviewId);
      if (review) review.helpful = response.helpfulCount;

      $(btn)
        .toggleClass('voted', response.voted)
        .find('.helpful-count')
        .text(response.helpfulCount);
    },
    error: function (xhr) {
      var msg = xhr.responseJSON ? xhr.responseJSON.message : 'Failed to vote';
      toast(msg, 'error');
    }
  });
}

function toggleComments(el) {
  $(el).closest('.review-card').find('.comments-list').toggleClass('open');
}

function addComment(reviewId) {
  toast('Comments feature coming soon!', 'info');
}

function renderReviewsPage() {
  const $container = $('#reviews-catalog');
  if (!$container.length) return;
  const q = App.query.trim().toLowerCase();
  let reviews = App.reviews.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  if (q) {
    reviews = reviews.filter(r => {
      const movie = App.movies.find(m => m.id === r.movieId);
      return (
        r.title.toLowerCase().includes(q) ||
        r.text.toLowerCase().includes(q)  ||
        r.username.toLowerCase().includes(q) ||
        (movie && movie.title.toLowerCase().includes(q))
      );
    });
  }
  $('#reviews-count').text(`${reviews.length} review${reviews.length !== 1 ? 's' : ''}`);
  if (!reviews.length) {
    $container.html('<div class="empty-state"><div class="icon"><i class="fa-solid fa-comment-slash"></i></div><p>No reviews match your search.</p></div>');
    return;
  }
  $container.html(reviews.map(r => reviewFeedCard(r)).join(''));
}

function reviewFeedCard(r) {
  const movie = App.movies.find(m => m.id === r.movieId);
  const stars = UIRenderer.renderStarsHTML(r.rating);
  return `
    <div class="review-card review-feed-card">
      <div class="review-header">
        <div class="reviewer-info">
          <div class="reviewer-avatar">${r.avatar}</div>
          <div>
            <div class="reviewer-name">${r.username}</div>
            <div class="reviewer-date">${formatDate(r.date)} · <a href="movie-details.html?id=${r.movieId}" class="inline-link">${movie ? movie.title : 'Movie'}</a></div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="review-stars">${stars}</div>
          <span class="review-rating-badge">${formatRating(r.rating)}</span>
        </div>
      </div>
      <div class="review-title">${r.title}</div>
      <div class="review-text">${r.text}</div>
      <div class="review-actions">
        <span class="result-count"><i class="fa-solid fa-thumbs-up"></i> ${r.helpful || 0} people found this helpful</span>
        <a class="see-all-link" href="movie-details.html?id=${r.movieId}">Open movie page <i class="fa-solid fa-arrow-right"></i></a>
      </div>
    </div>`;
}

function toggleFav(movieId, btn) {
  $.ajax({
    url: '/api/favorites/toggle',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({ movieId: movieId }),
    success: function (response) {
      if (response.added) {
        App.favorites.push(movieId);
        if (btn) $(btn).addClass('active');
        toast('Added to favorites!', 'success');
      } else {
        App.favorites = App.favorites.filter(id => id !== movieId);
        if (btn) $(btn).removeClass('active');
        toast('Removed from favorites', 'info');
      }
      updateDetailButtons(movieId);
      if (getPage() === 'profile') renderProfileContent();
    },
    error: function () { toast('Failed to update favorites', 'error'); }
  });
}

function toggleWL(movieId, btn) {
  $.ajax({
    url: '/api/watchlist/toggle',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({ movieId: movieId }),
    success: function (response) {
      if (response.added) {
        App.watchlist.push(movieId);
        if (btn) $(btn).addClass('bookmarked');
        toast('Added to watchlist!', 'success');
      } else {
        App.watchlist = App.watchlist.filter(id => id !== movieId);
        if (btn) $(btn).removeClass('bookmarked');
        toast('Removed from watchlist', 'info');
      }
      updateDetailButtons(movieId);
      if (getPage() === 'profile') renderProfileContent();
    },
    error: function () { toast('Failed to update watchlist', 'error'); }
  });
}

function updateDetailButtons(movieId) {
  const isFav = App.favorites.includes(movieId);
  const isWl  = App.watchlist.includes(movieId);
  const $fav  = $('#fav-btn');
  const $wl   = $('#wl-btn');
  if ($fav.length) {
    $fav.html(`<i class="fa-${isFav ? 'solid' : 'regular'} fa-heart"></i>${isFav ? 'Favorited' : 'Favorite'}`).toggleClass('active-state', isFav);
  }
  if ($wl.length) {
    $wl.html(`<i class="fa-${isWl ? 'solid' : 'regular'} fa-bookmark"></i>${isWl ? 'In Watchlist' : 'Watchlist'}`).toggleClass('active-state', isWl);
  }
}

function detailFav() {
  toggleFav(parseInt(new URLSearchParams(window.location.search).get('id')));
}
function detailWL() {
  toggleWL(parseInt(new URLSearchParams(window.location.search).get('id')));
}

function renderProfile() {
  const u = App.currentUser;
  $('#profile-avatar').text(u.avatar);
  $('#profile-name').text(u.username);
  $('#profile-email').text(u.email);
  $('#profile-bio').text(u.bio || 'No bio yet.');
  $('#profile-joined').html(`<i class="fa-solid fa-calendar"></i> Joined ${formatDate(u.joined)}`);
  renderProfileContent();
  initTabs();
  activateProfileTab(new URLSearchParams(window.location.search).get('tab') || 'favorites');
}

function renderProfileContent() {
  renderProfileGrid('#favorites-grid', App.favorites, 'favorites');
  renderProfileGrid('#watchlist-grid', App.watchlist, 'watchlist');
  renderProfileReviews();

  const u           = App.currentUser;
  const userReviews = App.reviews.filter(r => r.userId === u.id);
  const avgGiven    = userReviews.length
    ? (userReviews.reduce((s, r) => s + r.rating, 0) / userReviews.length).toFixed(1)
    : '0';
  $('#pstat-reviews').text(userReviews.length);
  $('#pstat-avg').text(formatRating(avgGiven));
  $('#pstat-favs').text(App.favorites.length);
  $('#pstat-watchlist').text(App.watchlist.length);
}

function renderProfileGrid(sel, ids, type) {
  const $g = $(sel).empty();
  if (!ids.length) {
    const iconClass = type === 'favorites' ? 'fa-heart' : 'fa-bookmark';
    $g.html(`<div class="empty-state" style="grid-column:1/-1"><div class="icon"><i class="fa-solid ${iconClass}"></i></div><p>No ${type} yet. Start adding movies!</p></div>`);
    return;
  }
  ids.forEach(id => {
    const m = App.movies.find(x => x.id === id);
    if (m) $g.append(cardHTML(m));
  });
}

function renderProfileReviews() {
  const $list      = $('#my-reviews-list').empty();
  const userReviews = App.reviews.filter(r => r.userId === App.currentUser.id);

  if (!userReviews.length) {
    $list.html('<div class="empty-state"><div class="icon"><i class="fa-solid fa-pen"></i></div><p>No reviews yet. Start reviewing movies!</p></div>');
    return;
  }

  userReviews.forEach(function (r) {
    const movie = App.movies.find(m => m.id === r.movieId);
    const stars = UIRenderer.renderStarsHTML(r.rating);
    $list.append(`
      <div class="review-card" data-review-id="${r.id}">
        <div class="review-header">
          <div class="reviewer-info">
            <div class="reviewer-avatar">${r.avatar}</div>
            <div>
              <div class="reviewer-name">${movie ? movie.title : 'Unknown Movie'}</div>
              <div class="reviewer-date">${formatDate(r.date)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <div class="review-stars" style="font-size:13px;">${stars}</div>
            <span class="review-rating-badge">${formatRating(r.rating)}</span>
          </div>
        </div>
        <div class="review-title">${r.title}</div>
        <div class="review-text">${r.text}</div>
      </div>
    `);
  });
}

function activateProfileTab(tab) {
  const validTabs = ['favorites', 'watchlist', 'reviews'];
  const targetTab = validTabs.includes(tab) ? tab : 'favorites';
  $('.tab-btn').removeClass('active');
  $(`.tab-btn[data-tab="${targetTab}"]`).addClass('active');
  $('.tab-content').removeClass('active');
  $(`#tab-${targetTab}`).addClass('active');
  if (getPage() === 'profile') {
    window.history.replaceState({}, '', `profile.html?tab=${targetTab}`);
    $('.nav-item').removeClass('active');
    const navMap = { favorites: 'favorites', watchlist: 'watchlist', reviews: 'profile' };
    $(`.nav-item[data-nav="${navMap[targetTab]}"]`).addClass('active');
  }
}

function initTabs() {
  $(document).off('click.tabs').on('click.tabs', '.tab-btn', function () {
    activateProfileTab($(this).data('tab'));
  });
}

function handleLogin(event) {
  event.preventDefault();
  const email    = $('#login-email').val().trim().toLowerCase();
  const password = $('#login-password').val().trim();

  $.ajax({
    url: '/api/auth/login',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({ email: email, password: password }),
    success: function (response) {
      App.currentUser = response;
      persistCurrentUser();
      toast('Welcome back!', 'success');
      setTimeout(function () { window.location.href = 'index.html'; }, 400);
    },
    error: function (xhr) {
      var msg = xhr.responseJSON ? xhr.responseJSON.message : 'Invalid email or password';
      toast(msg, 'error');
    }
  });
}

function handleRegister(event) {
  event.preventDefault();
  const username = $('#register-name').val().trim();
  const email    = $('#register-email').val().trim().toLowerCase();
  const password = $('#register-password').val().trim();
  if (!username || !email || !password) { toast('Please fill in all sign up fields', 'error'); return; }

  $.ajax({
    url: '/api/auth/register',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({ username: username, email: email, password: password }),
    success: function (response) {
      App.currentUser = response;
      persistCurrentUser();
      toast('Account created successfully!', 'success');
      setTimeout(function () { window.location.href = 'index.html'; }, 500);
    },
    error: function (xhr) {
      var msg = xhr.responseJSON ? xhr.responseJSON.message : 'Registration failed';
      toast(msg, 'error');
    }
  });
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.authUser);
  App.currentUser = null;
  window.location.href = 'login.html';
}

function renderLoginPage() { $('.loading-spinner').hide(); }

function initSidebar() {
  const page       = window.location.pathname.split('/').pop() || 'index.html';
  const profileTab = new URLSearchParams(window.location.search).get('tab') || 'favorites';

  $('.nav-item').removeClass('active');
  $('.nav-item').each(function () {
    const href   = $(this).attr('href') || '';
    const navKey = $(this).data('nav');
    if (page === 'profile.html' && navKey) {
      if ((profileTab === 'favorites' && navKey === 'favorites') ||
          (profileTab === 'watchlist' && navKey === 'watchlist') ||
          (profileTab === 'reviews'   && navKey === 'profile')) {
        $(this).addClass('active');
      }
      return;
    }
    if (!navKey && href === page) $(this).addClass('active');
    if (page !== 'profile.html' && navKey === 'profile' && href.split('?')[0] === page) $(this).addClass('active');
  });

  $(document).on('click', '.sidebar-toggle', function () {
    $('.sidebar').toggleClass('open');
    $('.sidebar-backdrop').toggleClass('visible');
  });
  $(document).on('click', '.sidebar-backdrop', function () {
    $('.sidebar').removeClass('open');
    $(this).removeClass('visible');
  });

  $(document).on('click',  '#logout-btn',      logout);
  $(document).on('submit', '#login-form',       handleLogin);
  $(document).on('submit', '#register-form',    handleRegister);

  $(document).on('click', '.auth-tab', function () {
    const form = $(this).data('form');
    $('.auth-tab').removeClass('active');
    $(this).addClass('active');
    $('.auth-form').removeClass('active');
    $(`.auth-form[data-form="${form}"]`).addClass('active');
  });

  $(document).on('click', '.password-toggle', function () {
    const targetId = $(this).data('target');
    const input    = document.getElementById(targetId);
    if (!input) return;
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    $(this).attr('aria-label', isPassword ? 'Hide password' : 'Show password');
    $(this).find('i').attr('class', isPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye');
  });
}

function syncHeaderUser() {
  if (!App.currentUser) return;
  const avatar = App.currentUser.avatar || App.currentUser.username.slice(0, 2).toUpperCase();
  $('.user-avatar').text(avatar);
  $('.js-current-user').text(App.currentUser.username);
  $('.js-current-email').text(App.currentUser.email);
}

function initNotifications() {
  $(document).on('click', '#notifications-btn', function (e) {
    e.stopPropagation();
    const $panel  = $('#notifications-panel');
    const wasOpen = $panel.hasClass('open');
    $('.notifications-panel').removeClass('open');
    $('#notifications-btn').removeClass('active');
    if (!wasOpen) {
      $panel.addClass('open');
      $(this).addClass('active');
    }
  });
  $(document).on('click', '.notifications-panel', e => e.stopPropagation());
  $(document).on('click', function () {
    $('.notifications-panel').removeClass('open');
    $('#notifications-btn').removeClass('active');
  });
  $(document).on('click', '#mark-all-read', function (e) {
    e.stopPropagation();
    markAllNotificationsRead();
  });
  $(document).on('click', '.notification-item', function () {
    const id   = $(this).data('id');
    const link = $(this).data('link');
    markNotificationRead(id);
    if (link) window.location.href = link;
  });
}

function buildNotifications() {
  if (!App.currentUser) return;
  const notifs        = [];
  const now           = new Date();
  const sevenDaysAgo  = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  App.movies
    .filter(m => new Date(m.dateAdded) >= sevenDaysAgo)
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
    .forEach(m => notifs.push({
      id: `new-movie-${m.id}`, type: 'new-movie', icon: 'fa-film',
      text: `<strong>${m.title}</strong> was just added to the catalog`,
      time: m.dateAdded, link: `movie-details.html?id=${m.id}`
    }));

  App.reviews.filter(r => r.userId === App.currentUser.id).forEach(r => {
    const movie = App.movies.find(m => m.id === r.movieId);
    (r.comments || []).forEach(c => {
      if (c.userId !== App.currentUser.id) {
        notifs.push({
          id: `comment-${r.id}-${c.id}`, type: 'comment', icon: 'fa-comment',
          text: `<strong>${c.username}</strong> commented on your review of <strong>${movie ? movie.title : 'a movie'}</strong>`,
          time: c.date, link: `movie-details.html?id=${r.movieId}`
        });
      }
    });
    if (r.helpful > 0) {
      notifs.push({
        id: `helpful-${r.id}`, type: 'helpful', icon: 'fa-thumbs-up',
        text: `Your review of <strong>${movie ? movie.title : 'a movie'}</strong> got <strong>${r.helpful}</strong> helpful vote${r.helpful !== 1 ? 's' : ''}`,
        time: r.date, link: `movie-details.html?id=${r.movieId}`
      });
    }
  });

  const relevantMovies = [...new Set([...App.favorites, ...App.watchlist])];
  App.reviews
    .filter(r => relevantMovies.includes(r.movieId) && r.userId !== App.currentUser.id && new Date(r.date) >= sevenDaysAgo)
    .forEach(r => {
      const movie  = App.movies.find(m => m.id === r.movieId);
      const isFav  = App.favorites.includes(r.movieId);
      notifs.push({
        id: `review-${r.id}`, type: 'review', icon: 'fa-star',
        text: `<strong>${r.username}</strong> reviewed <strong>${movie ? movie.title : 'a movie'}</strong> on your ${isFav ? 'favorites' : 'watchlist'}`,
        time: r.date, link: `movie-details.html?id=${r.movieId}`
      });
    });

  notifs.push({
    id: 'app-update-v1', type: 'update', icon: 'fa-bell',
    text: `Welcome to <strong>LumiStream</strong>! Click the star rating to review any movie`,
    time: new Date().toISOString().split('T')[0], link: 'catalog.html'
  });

  notifs.sort((a, b) => new Date(b.time) - new Date(a.time));
  App.notifications = notifs;
}

function renderNotificationsUI() {
  const $list  = $('#notifications-list');
  const $badge = $('#notif-badge');
  if (!$list.length) return;

  const unreadCount = App.notifications.filter(n => !App.readNotifications.includes(n.id)).length;
  if (unreadCount > 0) {
    $badge.text(unreadCount > 99 ? '99+' : unreadCount).removeClass('hidden');
  } else {
    $badge.addClass('hidden');
  }

  if (!App.notifications.length) {
    $list.html(`<div class="notification-empty"><i class="fa-regular fa-bell-slash"></i><div>No notifications yet</div></div>`);
    return;
  }

  $list.html(App.notifications.map(n => {
    const isUnread = !App.readNotifications.includes(n.id);
    return `
      <div class="notification-item ${isUnread ? 'unread' : ''}" data-id="${n.id}" data-link="${n.link || ''}">
        <div class="notification-icon ${n.type}"><i class="fa-solid ${n.icon}"></i></div>
        <div class="notification-content">
          <div class="notification-text">${n.text}</div>
          <div class="notification-time">${timeAgo(n.time)}</div>
        </div>
        <div class="unread-dot"></div>
      </div>`;
  }).join(''));
}

function markNotificationRead(id) {
  if (!App.readNotifications.includes(id)) {
    App.readNotifications.push(id);
    persistReadNotifications();
    renderNotificationsUI();
  }
}

function markAllNotificationsRead() {
  App.notifications.forEach(n => {
    if (!App.readNotifications.includes(n.id)) App.readNotifications.push(n.id);
  });
  persistReadNotifications();
  renderNotificationsUI();
  toast('All notifications marked as read', 'success');
}

function showLoading(show) {
  if (show) {
    $('.loading-spinner').show();
    $('#movie-grid,.movie-scroll,.details-layout,.reviews-section,.profile-layout,.reviews-page-layout').hide();
  } else {
    $('.loading-spinner').hide();
    $('#movie-grid,.movie-scroll,.details-layout,.reviews-section,.profile-layout,.reviews-page-layout').show();
  }
}

function showError(msg) {
  $('.main-content').append(
    `<div class="no-results"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><p>${msg}</p></div>`
  );
}

function goTo(url) { window.location.href = url; }

function toast(msg, type) {
  $('.toast').remove();
  const iconMap = { success: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info' };
  const icon    = iconMap[type || 'info'];
  const $t      = $(`<div class="toast ${type || 'info'}"><i class="fa-solid ${icon}"></i>${msg}</div>`);
  $('body').append($t);
  setTimeout(() => $t.remove(), 3000);
}

function timeAgo(dateStr) {
  const date      = new Date(dateStr);
  const now       = new Date();
  const diffDays  = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays === 0)  return 'Today';
  if (diffDays === 1)  return 'Yesterday';
  if (diffDays < 7)   return `${diffDays} days ago`;
  if (diffDays < 30)  return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) !== 1 ? 's' : ''} ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) !== 1 ? 's' : ''} ago`;
  return `${Math.floor(diffDays / 365)} year${Math.floor(diffDays / 365) !== 1 ? 's' : ''} ago`;
}

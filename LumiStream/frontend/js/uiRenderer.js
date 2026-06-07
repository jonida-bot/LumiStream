var UIRenderer = (function () {
  'use strict';

  function renderStarsHTML(rating) {
    var html = '';
    var value = Math.round((Number(rating) || 0) * 2) / 2;
    for (var i = 1; i <= 10; i++) {
      if (value >= i) {
        html += '<i class="fa-solid fa-star"></i>';
      } else if (value >= i - 0.5) {
        html += '<i class="fa-solid fa-star-half-stroke"></i>';
      } else {
        html += '<i class="fa-regular fa-star"></i>';
      }
    }
    return html;
  }

  function formatRating(rating) {
    return Number(rating || 0).toFixed(1) + '/10';
  }

  function getRatingLabel(rating) {
    var r = Number(rating) || 0;
    if (r >= 9.5) return 'Masterpiece';
    if (r >= 8.5) return 'Excellent';
    if (r >= 7.5) return 'Very Good';
    if (r >= 6.5) return 'Good';
    if (r >= 5.5) return 'Above Average';
    if (r >= 4.5) return 'Average';
    if (r >= 3.5) return 'Below Average';
    if (r >= 2.5) return 'Bad';
    if (r >= 1.5) return 'Very Bad';
    if (r >= 0.5) return 'Terrible';
    return '';
  }

  function renderMovieCard(m, options) {
    options = options || {};
    var favorites = options.favorites || [];
    var watchlist = options.watchlist || [];
    var getStats = options.getStats || function () { return { avgRating: 0, reviewCount: 0 }; };

    var tags = m.genre.slice(0, 2).map(function (g) {
      return '<span class="genre-tag">' + g + '</span>';
    }).join('');

    var isFav  = favorites.indexOf(m.id) > -1;
    var isWl   = watchlist.indexOf(m.id) > -1;
    var stats  = getStats(m.id);
    var safeSrc = 'https://via.placeholder.com/300x450/F4F1F7/7B61E3?text=' + encodeURIComponent(m.title);

    return (
      '<div class="movie-card" onclick="goTo(\'movie-details.html?id=' + m.id + '\')">' +
        '<div class="poster-wrapper">' +
          '<img src="' + m.poster + '" alt="' + m.title + '" loading="lazy" onerror="this.src=\'' + safeSrc + '\'">' +
          '<div class="poster-overlay">' +
            '<div class="quick-actions">' +
              '<button class="action-btn ' + (isFav ? 'active' : '') + '" title="Favorite"' +
                ' onclick="event.stopPropagation();toggleFav(' + m.id + ',this)">' +
                '<i class="fa-solid fa-heart"></i></button>' +
              '<button class="action-btn ' + (isWl ? 'bookmarked' : '') + '" title="Watchlist"' +
                ' onclick="event.stopPropagation();toggleWL(' + m.id + ',this)">' +
                '<i class="fa-solid fa-bookmark"></i></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="card-info">' +
          '<div class="card-title" title="' + m.title + '">' + m.title + '</div>' +
          '<div class="card-meta">' +
            '<span>' + m.year + '</span>' +
            '<span class="card-rating"><i class="fa-solid fa-star"></i>' + formatRating(stats.avgRating) + '</span>' +
          '</div>' +
          '<div class="card-genre">' + tags + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderStarDisplayInDOM(selector, rating) {
    jQuery(selector).html(renderStarsHTML(rating));
  }

  function renderSectionCards(selector, movies, options) {
    var $c = jQuery(selector).empty();
    jQuery.each(movies, function (i, m) {
      $c.append(renderMovieCard(m, options));
    });
  }

  function renderGridCards(movies, options) {
    var $g = jQuery('#movie-grid');
    if (!$g.length) return;
    $g.empty();

    if (!movies.length) {
      $g.html(
        '<div class="no-results">' +
          '<div class="icon"><i class="fa-solid fa-film"></i></div>' +
          '<p>No movies found matching your criteria.</p>' +
        '</div>'
      );
      jQuery('#result-count').text('0 movies');
      return;
    }

    jQuery.each(movies, function (i, m) {
      $g.append(renderMovieCard(m, options));
    });
    jQuery('#result-count').text(movies.length + ' movie' + (movies.length !== 1 ? 's' : ''));
  }

  function initStarPicker() {
    var $picker = jQuery('#star-picker');
    if (!$picker.length) return;

    var $fg    = jQuery('#sp-fg');
    var $text  = jQuery('#selected-rating');
    var $label = jQuery('#rating-label');
    var committed = 0;

    function ratingFromX(clientX) {
      var rect  = $picker[0].getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return Math.round(ratio * 100) / 10;
    }

    function applyRating(rating, save) {
      var pct = (rating / 10) * 100;
      $fg.css('width', pct + '%');
      $text.text(rating > 0 ? rating : '0');
      var lbl = getRatingLabel(rating);
      $label.text(lbl ? ' — ' + lbl : '');
      if (save) {
        committed = rating;
        window.selectedRating = rating;
        $picker.attr('aria-valuenow', rating);
      }
    }

    $picker.on('mousemove', function (e) {
      applyRating(ratingFromX(e.clientX), false);
    });

    $picker.on('mouseleave', function () {
      applyRating(committed, false);
    });

    $picker.on('click', function (e) {
      applyRating(ratingFromX(e.clientX), true);
    });

    $picker.on('touchmove', function (e) {
      e.preventDefault();
      applyRating(ratingFromX(e.originalEvent.touches[0].clientX), false);
    });

    $picker.on('touchend', function (e) {
      var x = e.originalEvent.changedTouches[0].clientX;
      applyRating(ratingFromX(x), true);
    });

    $picker.on('keydown', function (e) {
      var step = e.shiftKey ? 1.0 : 0.1;
      var next = committed;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp')   next = Math.min(10, +(committed + step).toFixed(1));
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowDown') next = Math.max(0,  +(committed - step).toFixed(1));
      if (next !== committed) applyRating(next, true);
    });

    applyRating(0, true);
  }

  function initStarRangeInput() { initStarPicker(); }

  return {
    renderStarsHTML: renderStarsHTML,
    formatRating: formatRating,
    getRatingLabel: getRatingLabel,
    renderMovieCard: renderMovieCard,
    renderStarDisplayInDOM: renderStarDisplayInDOM,
    renderSectionCards: renderSectionCards,
    renderGridCards: renderGridCards,
    initStarPicker: initStarPicker,
    initStarRangeInput: initStarRangeInput 
  };
}());

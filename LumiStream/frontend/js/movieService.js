var MovieService = (function () {
  'use strict';

  function normalizeRatingValue(value) {
    var num = Number(value) || 0;
    if (!num) return 0;
    return num <= 5 ? Number((num * 2).toFixed(1)) : Number(num.toFixed(1));
  }

  function normalizeMovie(movie) {
    return jQuery.extend({}, movie, { rating: normalizeRatingValue(movie.rating) });
  }

  function normalizeReview(review) {
    return jQuery.extend({}, review, { rating: normalizeRatingValue(review.rating) });
  }

  function loadMovies(callback) {
    jQuery.ajax({
      url: '/api/movies',
      type: 'GET',
      dataType: 'json',
      timeout: 10000,
      success: function (movies) {
        console.info('[LumiStream] ' + movies.length + ' movies loaded from API');
        callback(null, movies);
      },
      error: function (xhr, status) {
        console.error('[LumiStream] Failed to load movies from API (' + status + ')');
        callback(new Error('Failed to load movies'), []);
      }
    });
  }

  return {
    loadMovies: loadMovies,
    normalizeMovie: normalizeMovie,
    normalizeReview: normalizeReview,
    normalizeRatingValue: normalizeRatingValue
  };
}());

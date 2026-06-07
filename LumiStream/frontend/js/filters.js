var Filters = (function () {
  'use strict';

  function searchMovies(movies, query) {
    if (!query || !query.trim()) return movies;
    var q = query.toLowerCase().trim();
    return movies.filter(function (m) {
      return (
        m.title.toLowerCase().indexOf(q) > -1 ||
        m.director.toLowerCase().indexOf(q) > -1 ||
        m.genre.some(function (g) { return g.toLowerCase().indexOf(q) > -1; }) ||
        String(m.year).indexOf(q) > -1
      );
    });
  }

  function filterByGenre(movies, genre) {
    if (!genre || genre === 'All') return movies;
    return movies.filter(function (m) { return m.genre.indexOf(genre) > -1; });
  }

  function sortMovies(movies, sortKey, getStats) {
    var result = movies.slice();
    var gs = getStats || function () { return { avgRating: 0 }; };

    switch (sortKey) {
      case 'rating-high':
        result.sort(function (a, b) { return gs(b.id).avgRating - gs(a.id).avgRating; });
        break;
      case 'rating-low':
        result.sort(function (a, b) { return gs(a.id).avgRating - gs(b.id).avgRating; });
        break;
      case 'name-az':
        result.sort(function (a, b) { return a.title.localeCompare(b.title); });
        break;
      case 'name-za':
        result.sort(function (a, b) { return b.title.localeCompare(a.title); });
        break;
      case 'year-new':
        result.sort(function (a, b) { return b.year - a.year; });
        break;
      case 'year-old':
        result.sort(function (a, b) { return a.year - b.year; });
        break;
    }
    return result;
  }

  function applyAll(movies, query, genre, sortKey, getStats) {
    var result = searchMovies(movies, query);
    result = filterByGenre(result, genre);
    result = sortMovies(result, sortKey, getStats);
    return result;
  }

  function buildGenrePills(movies) {
    var $c = jQuery('#genre-pills');
    if (!$c.length) return;

    var genreMap = {};
    movies.forEach(function (m) {
      m.genre.forEach(function (g) { genreMap[g] = true; });
    });
    var genres = Object.keys(genreMap).sort();

    var html = '<button class="genre-pill active" data-genre="All">All</button>';
    genres.forEach(function (g) {
      html += '<button class="genre-pill" data-genre="' + g + '">' + g + '</button>';
    });
    $c.html(html);
  }

  return {
    searchMovies: searchMovies,
    filterByGenre: filterByGenre,
    sortMovies: sortMovies,
    applyAll: applyAll,
    buildGenrePills: buildGenrePills
  };
}());

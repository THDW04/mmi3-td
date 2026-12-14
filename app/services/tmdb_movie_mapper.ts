import { DateTime } from 'luxon'
import type { TmdbMovie } from '#services/tmdb_service'


export function toMovieAttributes(tmdbMovie: TmdbMovie) {
  return {
    tmdbId: tmdbMovie.id,
    title: tmdbMovie.title,
    originalTitle: tmdbMovie.original_title || null,
    overview: tmdbMovie.overview || null,
    posterPath: tmdbMovie.poster_path,
    backdropPath: tmdbMovie.backdrop_path,
    // TMDB renvoie une chaîne vide quand la date n'est pas connue
    releaseDate: tmdbMovie.release_date ? DateTime.fromISO(tmdbMovie.release_date) : null,
    voteAverage: tmdbMovie.vote_average,
    voteCount: tmdbMovie.vote_count,
    popularity: tmdbMovie.popularity,
    originalLanguage: tmdbMovie.original_language || null,
  }
}

export type MovieAttributes = ReturnType<typeof toMovieAttributes>
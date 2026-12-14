import { DateTime } from 'luxon'
import Movie from '#models/movie'
import tmdbService from '#services/tmdb_service'

export type MovieSyncChanges = Record<
  string,
  {
    old: unknown
    new: unknown
  }
>

export default class MovieSyncService {
  async syncMovie(tmdbId: number): Promise<MovieSyncChanges> {
    // Récupération du film depuis TMDB
    const tmdbMovie = await tmdbService.find(tmdbId)

    // Conversion TMDB -> modèle : tout le mapping est centralisé ici
    const data = {
      tmdbId: tmdbMovie.id,
      title: tmdbMovie.title,
      originalTitle: tmdbMovie.original_title || null,
      overview: tmdbMovie.overview || null,
      posterPath: tmdbMovie.poster_path,
      backdropPath: tmdbMovie.backdrop_path,
      releaseDate: tmdbMovie.release_date
        ? DateTime.fromISO(tmdbMovie.release_date)
        : null,
      voteAverage: tmdbMovie.vote_average,
      voteCount: tmdbMovie.vote_count,
      popularity: tmdbMovie.popularity,
      originalLanguage: tmdbMovie.original_language || null,
    }

    //Recherche du film dans la base
    const movie = await Movie.findBy('tmdbId', tmdbId)

    // Si le film n'existe pas, on le crée
    if (!movie) {
      await Movie.create(data)

      return Object.fromEntries(
        Object.entries(data).map(([key, value]) => [
          key,
          { old: null, new: value },
        ])
      )
    }

    // Comparaison des anciennes et nouvelles valeurs
    const changes: MovieSyncChanges = {}

    for (const [key, newValue] of Object.entries(data)) {
      const oldValue = movie[key as keyof Movie]

      const oldComparable =
        oldValue instanceof DateTime ? oldValue.toISODate() : oldValue

      const newComparable =
        newValue instanceof DateTime ? newValue.toISODate() : newValue

      if (oldComparable !== newComparable) {
        changes[key] = {
          old: oldComparable,
          new: newComparable,
        }

        ;(movie as any)[key] = newValue
      }
    }

    // Pas de modification = pas de requête SQL
    if (Object.keys(changes).length > 0) {
      await movie.save()
    }

    return changes
  }
}
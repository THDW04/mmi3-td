import { DateTime } from 'luxon'
import type Movie from '#models/movie'
import tmdbService from '#services/tmdb_service'
import { toMovieAttributes, type MovieAttributes } from '#services/tmdb_movie_mapper'

export type MovieSyncChanges = Record<string, { old: unknown; new: unknown }>

function toComparable(value: unknown) {
  return value instanceof DateTime ? value.toISODate() : value
}

export default class MovieSyncService {
  /**
   * Met à jour un film de la base à partir de son détail TMDB.
   * N'écrit en base que si au moins une colonne a changé, et renvoie
   * les colonnes modifiées avec leur ancienne et leur nouvelle valeur.
   */
  async sync(movie: Movie): Promise<MovieSyncChanges> {
    const tmdbMovie = await tmdbService.find(movie.tmdbId)
    const data = toMovieAttributes(tmdbMovie)

    const changes: MovieSyncChanges = {}
    const updates: Record<string, unknown> = {}

    for (const key of Object.keys(data) as (keyof MovieAttributes)[]) {
      const oldValue = toComparable(movie[key])
      const newValue = toComparable(data[key])

      if (oldValue !== newValue) {
        changes[key] = { old: oldValue, new: newValue }
        updates[key] = data[key]
      }
    }

    // Aucun changement = aucune requête SQL
    if (Object.keys(changes).length > 0) {
      movie.merge(updates as Partial<MovieAttributes>)
      await movie.save()
    }

    return changes
  }
}
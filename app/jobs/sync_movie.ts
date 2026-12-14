import { Job, exponentialBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import Movie from '#models/movie'
import MovieSyncService from '#services/movie_sync_service'
import logger from '@adonisjs/core/services/logger'
import { HTTPError } from 'ky'

interface SyncMoviePayload {
  movieId: number
}

export default class SyncMovieJob extends Job<SyncMoviePayload> {
  static options: JobOptions = {
    queue: 'tmdb',
    maxRetries: 4,
    retry: {
      backoff: exponentialBackoff({
        baseDelay: '5s',
        maxDelay: '5m',
      }),
    },
  }

  async execute() {
    const { movieId } = this.payload

    // On recherche le film dans la base.
    const movie = await Movie.find(movieId)

    // Le film a pu être supprimé depuis la mise en file.
    if (!movie) {
      logger.info(`Film ${movieId} introuvable, synchronisation ignorée.`)
      return
    }

    try {
      const service = new MovieSyncService()
      const changes = await service.sync(movie)

      logger.info(
        `Film ${movieId} synchronisé : ${Object.keys(changes).length} modification(s).`
      )
    } catch (error) {
      // Une réponse 404 ne doit pas provoquer de nouvelle tentative.
      if (error instanceof HTTPError && error.response.status === 404) {
        logger.warn(`Film TMDB ${movie.tmdbId} introuvable (404).`)
        return
      }

      // Les autres erreurs déclenchent le système de retry.
      throw error
    }
  }

  async failed(error: Error) {
    logger.error(
      `Échec définitif de la synchronisation du film ${this.payload.movieId} : ${error.message}`
    )
  }
}
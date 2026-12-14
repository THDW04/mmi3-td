import { Job } from '@adonisjs/queue'
import Movie from '#models/movie'
import SyncMovieJob from '#jobs/sync_movie'
import logger from '@adonisjs/core/services/logger'

export default class SyncAllMoviesJob extends Job {
  static options = {
    queue: 'tmdb',
  }

  async execute() {
    const movies = await Movie.query().select('id')

    if (movies.length === 0) {
      logger.info('Aucun film à synchroniser.')
      return
    }

    const payloads = movies.map((movie) => ({
      movieId: movie.id,
    }))

    const { jobIds } = await SyncMovieJob.dispatchMany(payloads)
      .toQueue('tmdb')

    logger.info(
      `${jobIds.length} jobs de synchronisation ajoutés à la file tmdb.`
    )
  }
}
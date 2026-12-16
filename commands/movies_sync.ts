import { args, BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { HTTPError } from 'ky'
import Movie from '#models/movie'
import SyncMovieJob from '#jobs/sync_movie'
import SyncAllMoviesJob from '#jobs/sync_all_movies'
import MovieSyncService from '#services/movie_sync_service'

const MAX_VALUE_LENGTH = 60

/**
 * Raccourcit les valeurs longues (synopsis) pour que le tableau reste lisible.
 */
function format(value: unknown): string {
  const text = value === null || value === undefined ? 'null' : String(value)

  return text.length > MAX_VALUE_LENGTH ? `${text.slice(0, MAX_VALUE_LENGTH)}…` : text
}

export default class MoviesSync extends BaseCommand {
  static commandName = 'movies:sync'
  static description = 'Met à jour un film (ou tout le catalogue) depuis TMDB'

  static help = [
    'node ace movies:sync 42          Met à jour le film 42 tout de suite',
    'node ace movies:sync 42 --queue  Met le job en file (traité par le worker)',
    'node ace movies:sync --all       Lance la mise à jour complète',
  ]

  // Démarre l'application : nécessaire pour accéder à la base et à la file
  static options: CommandOptions = {
    startApp: true,
  }

  @args.string({ description: 'Identifiant local du film', required: false })
  declare id?: string

  @flags.boolean({ description: 'Met le job en file au lieu de l’exécuter maintenant' })
  declare queue: boolean

  @flags.boolean({ description: 'Met à jour tous les films du catalogue' })
  declare all: boolean

  async run() {
    if (this.all && this.id) {
      return this.fail('Utilisez soit un identifiant, soit --all, pas les deux.')
    }

    if (this.all) {
      return this.syncAll()
    }

    if (!this.id) {
      return this.fail('Indiquez un identifiant de film ou utilisez --all.')
    }

    const movieId = Number(this.id)

    if (!Number.isInteger(movieId) || movieId <= 0) {
      return this.fail(`Identifiant invalide : "${this.id}".`)
    }

    const movie = await Movie.find(movieId)

    if (!movie) {
      return this.fail(`Aucun film avec l'identifiant ${movieId} en base.`)
    }

    if (this.queue) {
      await SyncMovieJob.dispatch({ movieId })
      this.logger.success(`Job de mise à jour du film ${movieId} ajouté à la file.`)
      return
    }

    await this.syncNow(movie)
  }

  /**
   * Met à jour tous les films : un job « mise à jour complète » est mis en file,
   * il crée lui-même un job par film.
   */
  private async syncAll() {
    await SyncAllMoviesJob.dispatch({})
    this.logger.success('Mise à jour complète ajoutée à la file.')
  }

  /**
   * Met à jour un film immédiatement, sans passer par le worker.
   */
  private async syncNow(movie: Movie) {
    try {
      const changes = await new MovieSyncService().sync(movie)
      const entries = Object.entries(changes)

      if (entries.length === 0) {
        this.logger.info(`Le film ${movie.id} (${movie.title}) est déjà à jour.`)
        return
      }

      const table = this.ui.table()
      table.head(['Colonne', 'Ancienne valeur', 'Nouvelle valeur'])

      for (const [column, { old, new: current }] of entries) {
        table.row([column, format(old), format(current)])
      }

      table.render()
      this.logger.success(`Film ${movie.id} mis à jour : ${entries.length} modification(s).`)
    } catch (error) {
      if (error instanceof HTTPError && error.response.status === 404) {
        return this.fail(`Le film TMDB ${movie.tmdbId} n'existe plus chez TMDB (404).`)
      }

      this.fail(`Échec de la mise à jour : ${(error as Error).message}`)
    }
  }

  /**
   * Affiche l'erreur et termine la commande avec un code de sortie non nul.
   */
  private fail(message: string) {
    this.logger.error(message)
    this.exitCode = 1
  }
}
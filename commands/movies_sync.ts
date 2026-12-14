import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class MoviesSync extends BaseCommand {
  static commandName = 'movies:sync'
  static description = ''

  static options: CommandOptions = {}

  async run() {
    this.logger.info('Hello world from "MoviesSync"')
  }
}
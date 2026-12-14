import SyncAllMoviesJob from '#jobs/sync_all_movies'

await SyncAllMoviesJob.schedule({})
  .id('tmdb-nightly-sync')
  .cron('0 3 * * *')
  .timezone('Europe/Paris')
  .run()
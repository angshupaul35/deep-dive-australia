import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import { api } from './src/api.js'
const db = new DatabaseSync(process.env.DB_PATH || 'preview.sqlite')
if (!db.prepare("select name from sqlite_master where name='records'").get())
  db.exec(fs.readFileSync('drizzle/0000_slimy_sally_floyd.sql', 'utf8'))
const DB = {
  prepare(sql) {
    return {
      bind(...p) {
        let s = db.prepare(sql)
        return {
          first: () => s.get(...p),
          all: () => ({ results: s.all(...p) }),
          run: () => ({ meta: s.run(...p) }),
        }
      },
    }
  },
  batch(list) {
    db.exec('BEGIN IMMEDIATE')
    try {
      let r = list.map((x) => x.run())
      db.exec('COMMIT')
      return r
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  },
}
export const handle = (req) => api(req, { ...process.env, OWNER_ID: null, DB })

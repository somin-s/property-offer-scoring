import { readFileSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const model = readFileSync('model.ts', 'utf8')
const view = readFileSync('view.html', 'utf8')
const script = stripTypeScriptTypes(model).replaceAll('export ', '')
writeFileSync('index.html', view.replace('/* MODEL */', () => script))

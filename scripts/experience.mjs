import {readFileSync, writeFileSync} from 'node:fs'
const defaults=JSON.parse(readFileSync('studio-src/experience.json'))
writeFileSync('public/assets/defaults.js','const experienceDefaults='+JSON.stringify(defaults)+';')

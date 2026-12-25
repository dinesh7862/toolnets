import fs from 'node:fs'
const packages=JSON.parse(fs.readFileSync('package-lock.json')).packages
const rows=Object.entries(packages).filter(([key])=>key).map(([key,p])=>[key.split('node_modules/').at(-1),p.version,p.license].join(' | ')).sort()
fs.writeFileSync('LICENSES.md','# Locked dependencies and licenses\n\nIncludes transitive, development and platform-specific packages. The PDF worker is from pdfjs-dist. Manrope is distributed by Fontsource.\n\nPackage | Version | SPDX license\n---|---|---\n'+rows.join('\n')+'\n')

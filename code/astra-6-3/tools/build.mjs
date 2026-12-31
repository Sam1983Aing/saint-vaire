import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {build} from 'esbuild'
const result=await build({entryPoints:['src/start.js'],format:'iife',platform:'browser',bundle:true,minify:true,write:false,target:'es2020',legalComments:'none'})
const code=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const source=readFileSync('src/shell.html','utf8')
const license=readFileSync('node_modules/three/LICENSE','utf8')
const bytes=Buffer.from(source.replace('<!--film-->',()=>`<!--${license}-->\n<script>${code}</script>`))
if(bytes.length>=1000000) throw Error('Page exceeds 1 MB')
writeFileSync('.draft.html',bytes)
renameSync('.draft.html','index.html')
console.log(bytes.length+' bytes')

import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const port = 5341
const home=new URL('../index.html', import.meta.url)
createServer(async (req,res)=>{
 if(!['/','/index.html'].includes(req.url.split('?')[0]))return res.writeHead(404).end()
 try{const file=await readFile(home);res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8','Cache-Control':'no-store'}).end(file)}
 catch{res.writeHead(503).end()}
}).listen(port,'127.0.0.1',()=>console.log('Saint Vaire on http://127.0.0.1:'+port+'/'))

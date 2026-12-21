const http=require("node:http"),fs=require("node:fs"),path=require('node:path'),root=path.resolve(process.argv[2] === "dist" ? "dist" : "cobalt")
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.ttf':'font/ttf','.pdf':'application/pdf','.webp':'image/webp'}
let server=http.createServer((req,res)=>{let pathname=new URL(req.url,"http://localhost").pathname;let f=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
fs.readFile(f,(err,buf)=>{res.writeHead(err?404:200,{'Content-Type':types[path.extname(f)]||'text/plain','Cache-Control':'no-store'});res.end(err?'Missing':buf)})})
server.listen(8194,'127.0.0.1',()=>{console.log('Local http://127.0.0.1:8194/');http.get('http://127.0.0.1:8194/',r=>{console.log('HTTP',r.statusCode);r.resume()}).on('error',e=>console.error(e.message))})

const fs=require('fs'),R=f=>fs.readFileSync('cobalt/'+f,'utf8')
let html=R('index.html').replace('<link rel="stylesheet" href="paper.css">',()=>'<style>'+R('paper.css')+R('edition.css')+R('details.css')+R('process.css')+R('experience.css')+'</style>')
for(const style of ['edition','details','process','experience'])html=html.replace('<link rel="stylesheet" href="'+style+'.css">','')
const three=R('three.js').trim(),i=three.lastIndexOf('export{')
if(i<0)throw Error('Missing Three.js')
const fields=three.slice(i+7,three.lastIndexOf('}')).split(',').map(f=>f.trim().split(' as ').reverse().join(':'))
let js='const T=(()=>{'+three.slice(0,i)+'\nreturn {'+fields.join(',')+'}})();\n'
function strip(f){return R(f).replace(/^(?:import .*|export \{.*)$/gm,'').replace(/^export /gm,'')}
js+=['drive.js','studio.js','press.js','route.js','machines.js','embedding.js','atlas.js','samples.js','journey.js','ink.js','type.js','process.js','details.js'].map(strip).join('\n')+'\n;(()=>{\n'+strip('edition.js')+'\n})();'
new Function(js)
html=html.replace('<script type="module" src="edition.js"></script>',()=>'<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>')
for(let [file,mime] of Object.entries({'monogram.svg':'image/svg+xml','folio.webp':'image/webp','Display.ttf':'font/ttf','Italic.ttf':'font/ttf','inter.woff2':'font/woff2','STIXTwoMath.woff2':'font/woff2','Sebastian-Barrio-CV.pdf':'application/pdf'})){
 const data='data:'+mime+';base64,'+fs.readFileSync('cobalt/'+file).toString('base64')
 html=html.replaceAll('url('+file+')',()=> 'url('+data+')').replaceAll('src="'+file+'"',()=> 'src="'+data+'"').replaceAll('href="'+file+'"',()=> 'href="'+data+'"')
}
html=html.replace('</head>',()=>'<!--\n'+['Display-OFL.txt','Italic-OFL.txt','inter-LICENSE.txt','STIX-OFL.txt','three-LICENSE.txt'].map(R).join('\n')+'\n--></head>')
// Validate HTML attributes separately from the detail templates in the inline script.
const broken=html.split('<script>')[0].match(/(?:src|href)="(?!data:|#|https:|mailto:)[^"]+"/g)
if(broken)throw Error(String(broken))
fs.mkdirSync('outputs',{recursive:true})
fs.writeFileSync('outputs/Cobalt-Type.html',html)
console.log('Built self-contained file',html.length)


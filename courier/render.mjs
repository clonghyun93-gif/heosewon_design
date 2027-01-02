import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const bundle=await build({entryPoints:['studio.js'],bundle:true,write:false,globalName:'studio'})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
 const page=await browser.newPage()
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 await page.evaluate(()=>window.draw=studio.render())
 for(const [name,n,count,motion] of [['pino.png',960,1,'pose'],['courier.webp',320,80,'pose'],['idle.webp',320,96,'idle']]){
   if(process.argv.includes('--idle') && motion!=='idle') continue
   const data=await page.evaluate(args=>window.draw(...args),[n,count,motion])
   fs.writeFileSync('../static/img/'+name,Buffer.from(data.split(',')[1],'base64'))
   console.log(name)
   if(process.argv.includes('--still'))break
 }
} finally {await browser.close()}

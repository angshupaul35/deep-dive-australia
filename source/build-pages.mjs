import fs from 'node:fs'
import path from 'node:path'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {page} from './src/page.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const out='../docs'
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'.nojekyll'),'')
fs.cpSync('public',out,{recursive:true})
for(const file of fs.readdirSync(out)){
  if(/^(Scene|Viewer|chunk)-[A-Z0-9]{8}\.js$/.test(file))fs.unlinkSync(path.join(out,file))
}
// The live server uses paths from the domain root. For Pages, use local
// assets and hash navigation so refreshes also work under /repository-name/.
const pages={
  name:'pages',
  setup(ctx){
    ctx.onLoad({filter:/[\\/]src[\\/](App|Forms|Hero|planet|references)\.tsx?$/}, ({path:file})=>{
      let code=fs.readFileSync(file,'utf8')
        .replace(/\/(models\/|marine\/|planet\/|reef\.webp|ocean\.png|wave\.svg|journal-)/g,'./$1')
        .replaceAll('href="/','href="#/')
        .replaceAll("href={'/' +","href={'#/' +")
        .replaceAll("location.pathname","(location.hash.slice(1).split('?')[0] || '/')")
        .replaceAll("a.pathname.slice(1)","a.hash.slice(2)")
        .replaceAll("location.search","location.hash.split('?')[1] || ''")
        .replace("history.pushState(null, '', a.pathname)","history.pushState(null, '', a.hash)")
        .replace("history.pushState(null, '', '/' + path)","history.pushState(null, '', '#/' + path)")
        .replace("history.replaceState(null, '', y)","history.replaceState(null, '', '#' + y)")
        .replace("'/booking/confirmation?id='","'#/booking/confirmation?id='")
        .replace("a.className === 'skip'","!a.hash.startsWith('#/')")
        .replace(/export async function api\([\s\S]*?\n\}/,"import { api } from '../pages-api.js'\nexport { api }")
        .replace("Your demo reservation is saved.","Your demo is saved in this tab only.")
        .replaceAll('Private preview', 'Portfolio demo').replaceAll('private preview','portfolio demo')
        .replace('Subscription removed.', 'Demo only. No subscription was changed.')
        .replace('Saved to the demo mailing list.', 'Demo only. Your address was not saved.')
        .replace('Your enquiry is saved in the demo inbox.', 'Demo only. No enquiry was sent or saved.')
        .replace("msg('Saving.')","msg('Checking demo form.')")
        .replace("'Send enquiry'","'Try enquiry demo'")
        .replace("'Subscribe'","'Try signup demo'")
        .replace(/This preview stores submitted sample contact details[^']+/,"This is a browser-only portfolio demo. Use fictional details. Forms do not send or keep your contact information. Sample references and seat counts last for this tab. Sound preferences stay in this browser. The conditions button queries Open-Meteo for the selected dive site.")
        .replace('Use the enquiry form to request removal of a sample booking.', 'Close this tab to clear demo bookings.')
        .replace("if (key === 'booking' || key === 'admin' || legal[key])","if (key === 'admin') return F({kind:'missing',from:'/'})\n      if (key === 'booking' || legal[key])")
      return {contents:code,loader:'tsx'}
    })
  }
}
await build({entryPoints:['src/main.tsx'],outdir:out,format:'esm',bundle:true,
  splitting:true,minify:true,jsx:'automatic',external:['/*.woff2','/*.webp'],
  define:{'process.env.NODE_ENV':'"production"'},plugins:[pages]})
const style=path.join(out,'main.css')
fs.writeFileSync(style,fs.readFileSync(style,'utf8').replaceAll('url(/','url(./'))
const html=await page(new URL('https://example.invalid/')).text()
fs.writeFileSync(path.join(out,'index.html'),html
  .replace(/<link rel="canonical"[^>]+>/,'')
  .replace('https://example.invalid/reef.webp','./reef.webp')
  .replaceAll('href="/','href="./').replaceAll('src="/','src="./'))
console.log('GitHub Pages site built in docs/')

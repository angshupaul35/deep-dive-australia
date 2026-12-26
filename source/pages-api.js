// GitHub Pages portfolio adapter. Never send form data or store contact details.
import {defaults,localDay} from './src/data.js'
const prefix = 'deepdive:sample:'
export async function api(path, data) {
  const [action,query] = path.split('?')
  const q = new URLSearchParams(query)
  const key = (site,dive,day) => prefix + [site,dive,day].join(':')
  if (action === 'config') return {...defaults, stripe:false, ai:false}
  if (action === 'calendar') return Array.from({length:84},(_,i)=>{
    const day=localDay(i+1)
    const count=Number(sessionStorage.getItem(key(q.get('site'),q.get('dive'),day)) || 0)
    return {day,left:defaults.closed.includes(day)?0:Math.max(0,defaults.capacity-count)}
  })
  if (action === 'booking') {
    const id = 'DEMO-' + crypto.randomUUID().slice(0,8).toUpperCase()
    const slot = key(data.site,data.dive,data.date)
    const count = Number(sessionStorage.getItem(slot) || 0) + Number(data.guests)
    if(count>defaults.capacity) throw Error('Select a different demo date.')
    sessionStorage.setItem(slot,String(count))
    sessionStorage.setItem(prefix+id,'demo')
    return {id,status:'demo'}
  }
  if (action === 'status'){
    if (!sessionStorage.getItem(prefix+q.get('id'))) throw Error('Open this demo reference in the original tab.')
    return {status:'demo'}
  }
  if (action === 'conditions'){
    const [, ,lat,lon] = defaults.sites[Number(q.get('site'))]
    const current = async (host,endpoint,fields) => {
      const r=await fetch('https://'+host+'.open-meteo.com/v1/'+endpoint+'?latitude='+lat+'&longitude='+lon+'&current='+fields,{signal:AbortSignal.timeout(6500)})
      if(!r.ok) throw Error('Unavailable')
      return (await r.json()).current
    }
    const [a,w]=await Promise.all([current('api','forecast','temperature_2m,wind_speed_10m'),current('marine-api','marine','sea_surface_temperature')])
    if(a?.temperature_2m==null||w?.sea_surface_temperature==null)throw Error('Unavailable')
    return {air:a.temperature_2m,wind:a.wind_speed_10m,sea:w.sea_surface_temperature,time:a.time}
  }
  if(['message','newsletter','unsubscribe'].includes(action))return {demo:true}
  throw Error('This feature requires the server edition.')
}

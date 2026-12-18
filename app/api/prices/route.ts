import data from '../../catalog.json'
import {categoryPrices,singlePrice} from '../../price-reader'
export const dynamic='force-dynamic'
const rows=[...data.machines,...data.displays]
// Only public product information is served to the GitHub Pages frontend.
const headers={'Cache-Control':'no-store, max-age=0','Access-Control-Allow-Origin':'https://phanmautuyen.github.io'}
export async function GET(request:Request){
 const params=new URL(request.url).searchParams
 const id=params.get('id'),category=params.get('category')
 const product=rows.find(p=>String(p.id)===id)
 const group=rows.filter(p=>p.category===category)
 const path=product?.path || (group.length ? '/'+category : null)
 if(!path || !/^\/[a-z0-9._-]+$/i.test(path))return Response.json({error:'invalid'},{status:400,headers})
 try{
  let url=new URL(path,'https://hoanglongcomputer.vn')
  const init:RequestInit={headers:{Accept:'text/html','Accept-Language':'vi-VN,vi;q=0.9'},redirect:'manual',signal:AbortSignal.timeout(13000)}
  let res=await fetch(url,init)
  if(!product && [301,302,307,308].includes(res.status) && res.headers.get('location')){
   const moved=new URL(res.headers.get('location')!,url)
   if(moved.origin===url.origin && !moved.username && !moved.password)res=await fetch(moved,init)
  }
  if(!res.ok)return Response.json({error:'source_'+res.status},{status:502,headers})
  const html=await res.text()
  const time=Date.now()
  const book=product?singlePrice(html,product,time):categoryPrices(html,group,time)
  if(!Object.keys(book).length)return Response.json({error:'unverified'},{status:502,headers})
  return Response.json({book},{headers})
 }catch(err){console.warn('HLC price check',err instanceof Error ? err.message : 'connection_error');return Response.json({error:'source_unavailable'},{status:502,headers})}
}

'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import {items} from './selector'
import type {PriceBook} from './price-reader'
const cacheKey='hlc:prices:2026-12-16-v1'
async function read(query:string){
 try{
  const r=await fetch('/api/prices?'+query,{cache:'no-store',signal:AbortSignal.timeout(16500)})
  if(r.ok)return (await r.json() as {book:PriceBook}).book
  const details=await r.json() as {error:string}
  console.warn('Kiểm tra giá Hoàng Long',r.status,details?.error)
 }catch(e){console.warn('Không kết nối được nguồn giá',e)}
 return {}
}
function clean(book:PriceBook){
 const result:PriceBook={}
 for(const p of items){
  const val=book?.[p.id]
  if(val && Number.isSafeInteger(val.price)&&val.price>0&&Number.isSafeInteger(val.time)&&val.time>=p.time&&val.time<=Date.now()+300000)result[p.id]={price:val.price,time:val.time}
 }
 return result
}
export function usePrices(){
 const [prices,setPrices]=useState<PriceBook>({})
 const [busy,setBusy]=useState('')
 const [missed,setMissed]=useState<number[]>([])
 const [old,setOld]=useState(false)
 const lock=useRef(false)
 const refresh=useCallback(async(ids?:number[])=>{
  if(lock.current)return ''
  lock.current=true
  const updated:PriceBook={}
  const target=ids?items.filter(p=>ids.includes(p.id)):items
  const tasks=ids?target.map(p=>'id='+p.id):[...new Set(target.map(p=>'category='+encodeURIComponent(p.category)))]
  const len=tasks.length
  let end=0
  setBusy('Đang kiểm tra giá…')
  try{
   async function load(){
    while(tasks.length){
     const task=tasks.shift()!
     Object.assign(updated,clean(await read(task)))
     setBusy('Đã kiểm tra '+(++end)+'/'+len+' nguồn')
    }
   }
   await Promise.all([load(),load(),load()])
   const error=target.filter(p=>!updated[p.id]).map(p=>p.id)
   setMissed(prev=>[...prev.filter(id=>!target.some(t=>t.id===id)),...error])
   setPrices(prev=>{
    const next={...prev,...updated}
    try{localStorage.setItem(cacheKey,JSON.stringify(next))}catch{}
    return next
   })
   return error.length===0?'Đã cập nhật giá từ Hoàng Long Computer.':error.length===target.length?'Chưa lấy được giá mới. Trang đang giữ giá đã xác minh gần nhất.':'Đã cập nhật '+(target.length-error.length)+'/'+target.length+' sản phẩm. Các mục còn lại giữ giá cũ.'
  }finally{lock.current=false;setBusy('')}
 },[])
 useEffect(()=>{
  let saved:PriceBook={}
  try{saved=clean(JSON.parse(localStorage.getItem(cacheKey)||'{}'))}catch{}
  setPrices(saved)
  if(items.some(p=>Date.now()-(saved[p.id]?.time??p.time)>3600000))void refresh()
 },[refresh])
 useEffect(()=>{
  const check=()=>setOld(items.some(p=>Date.now()-(prices[p.id]?.time??p.time)>86400000))
  check()
  const t=setInterval(check,60000)
  return ()=>clearInterval(t)
 },[prices])
 return {prices,refresh,missed,busy,old}
}

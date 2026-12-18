import data from './catalog.json' with {type:'json'}
import type {PriceBook} from './price-reader'
export const origin='https://hoanglongcomputer.vn'
export const {machines,displays}=data
export const items=[...machines,...displays]
export type Machine=typeof machines[number]
export type Display=typeof displays[number]
export type Option={id:number,monitor:number}
export type Choice={key:string,machine:Machine,screen:Display|null,total:number,remaining:number,updated:number}
export const purposes=['Văn phòng','Gaming','Đồ họa','Dựng video']
export const tags:Record<string,string[]>={
 'Gaming':['LoL','Valorant','FIFA Online 4','CS2','PUBG','GTA V','Elden Ring','Cyberpunk 2077','Apex Legends','Warzone'],
 'Văn phòng':['Word','Excel','PowerPoint'],
 'Đồ họa':['Photoshop','Illustrator','Blender','AutoCAD','Lightroom','3ds Max','Cinema 4D'],
 'Dựng video':['Premiere Pro','After Effects']
}
export function pretty(t:string){return t==='FIFA Online 4'?'FC Online':t}
export function fullTag(t:string){return t==='FIFA Online 4'?'FC Online (FIFA Online 4)':t==='LoL'?'Liên Minh Huyền Thoại (LoL)':t}
export function fmt(n:number){return n.toLocaleString('vi-VN').replaceAll(',','.')}
export function money(n:number){return fmt(n)+' ₫'}
const formatter=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export function stamp(time:number){
 const parts=Object.fromEntries(formatter.formatToParts(time).map(v=>[v.type,v.value]))
 return parts.hour+':'+parts.minute+' · '+parts.day+'/'+parts.month+'/'+parts.year
}
export function parseInput(v:string){
 const n=v.trim().toLowerCase()
 const mil=n.match(/^(\d{1,3})(?:[.,](\d{1,2}))?\s*(?:tr|triệu|m)$/)
 if(mil)return Math.min(999999999,Math.round(Number(mil[1]+'.'+(mil[2]||'0'))*1000000))
 return Math.min(999999999,Number(n.replace(/[^0-9]/g,'')))
}
export function img(m:Machine){return '/cases/'+m.photo+([7,24,25,40].includes(m.photo)?'.png':'.jpg')}
export function shortName(m:Machine){
 const name=m.uses[0]==='Đồ họa'?'Đồ họa':m.uses[0]
 return 'PC '+name+' '+m.cpu.replace('Core ','')
}
export function keyOf(o:Option){return o.id+'_'+o.monitor}
export const optionOf=(choice:Choice):Option=>({id:choice.machine.id,monitor:choice.screen?.id||0})
export function toggleComparison(selected:Option[],item:Option){
 const exists=selected.some(o=>keyOf(o)===keyOf(item))
 return exists?selected.filter(o=>keyOf(o)!==keyOf(item)):selected.length<3?[...selected,item]:selected
}
export function priceChoice(o:Option,budget:number,prices:PriceBook):Choice{
 const m=machines.find(p=>p.id===o.id)!
 const s=displays.find(p=>p.id===o.monitor)
 if(!m || (o.monitor!==0&&!s) || (m.display && s))throw new Error('Lựa chọn không hợp lệ')
 const machine={...m,...prices[m.id]}
 const screen=s?{...s,...prices[s.id]}:null
 const total=machine.price+(screen?.price||0)
 return {machine,screen,total,key:keyOf(o),remaining:budget-total,updated:Math.min(machine.time,screen?.time??machine.time)}
}
export type Filter={budget:number,use:string,extraUses?:string[],apps:string[],query:string,monitor:number,sort:string}
// monitor = -1 for an HLC set, 0 for the PC tower alone, or the ID of a separate display.
export const initial:Filter={budget:25000000,use:'Gaming',extraUses:[],apps:[],query:'',monitor:0,sort:'near'}
const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/[^a-z0-9]/g,'')
// A display is always paid for from the customer’s total, never added to it.
export function budgetPlan(f:Pick<Filter,'budget'|'monitor'>,prices:PriceBook={}){
 const options=displays.map(d=>({...d,...prices[d.id]}))
 const screen=options.find(d=>d.id===f.monitor)??null
 const included=f.monitor===-1
 const available=included?null:Math.max(0,f.budget-(screen?.price??0))
 return {total:f.budget,screen,options,included,available}
}
export type BudgetPlan=ReturnType<typeof budgetPlan>
export function select(f:Filter,prices:PriceBook={}){
 const plan=budgetPlan(f,prices)
 const words=f.query.trim().split(/\s+/).map(norm)
 const full=machines.filter(m=>{
  if(plan.included!==!!m.display)return false
  if(f.use&&!m.uses.includes(f.use))return false
  if(f.extraUses?.some(u=>!m.uses.includes(u)))return false
  if(!f.apps.every(t=>m.tags.includes(t)))return false
  const desc=norm([m.name,m.sku,m.cpu,m.gpu,m.ram+'GB',m.ddr,m.ssd,m.board,...m.uses,...m.tags.map(fullTag),' '+(m.tags.includes('FIFA Online 4')?'FO4 FC Online':'')].join(' '))
  return words.every(word=>desc.includes(word))
 }).map(m=>priceChoice({id:m.id,monitor:Math.max(f.monitor,0)},f.budget,prices))
 const matched=full.filter(c=>c.machine.price<=(plan.available??plan.total) && c.total<=plan.total)
 matched.sort((a,b)=>f.sort==='low'?a.total-b.total:f.sort==='ram'?b.machine.ram-a.machine.ram||a.total-b.total:b.total-a.total)
 const cheapest=full.length?Math.min(...full.map(c=>c.total)):null
 return {matched,cheapest,plan}
}
export type Address='anh'|'chị'|'mình'
type MessageOptions={address?:Address,apps?:string[],stale?:boolean}
const chatPrice=(n:number)=>fmt(n)+'đ'
function screenName(name:string,spec:string){
 const parts=spec.split(' · ')
 const size=parts[0].replace('″',' inch')
 const rate=parts.find(x=>x.endsWith('Hz'))?.replace(' Hz','Hz')
 return [name,size,rate].filter(Boolean).join(' ')
}
function chatUse(m:Machine,apps:string[]){
 // A PC saved for comparison can belong to a previous set of filters.
 if(!apps.length||apps.length>2||!apps.every(t=>m.tags.includes(t)))return ''
 const games=apps.every(t=>tags.Gaming.includes(t))
 const programs=apps.every(t=>!tags.Gaming.includes(t))
 if(!games&&!programs)return ''
 const names=apps.map(t=>t==='LoL'?'Liên Minh':pretty(t)).join(' với ')
 return (games?'chơi ':'dùng ')+names
}
// Bundled screens have a product page for reference. The set already includes their price.
export function displayPath(c:Choice){
 return c.screen?.path??c.machine.displayPath
}
export function adviceLinks(c:Choice){
 const screen=displayPath(c)
 const pc=c.machine.display?'Cây PC trong bộ kèm màn':'Cây PC'
 const links=[pc+'\n'+origin+c.machine.path]
 if(screen)links.push('Màn hình\n'+origin+screen)
 return links.join('\n\n')
}
export function summary(c:Choice,{address='anh',apps=[],stale=false}:MessageOptions={}){
 const {machine:m,screen:s}=c
 const cpu=m.cpu.replace(/^Core i/,'i')
 const gpu=m.gpu.replace(' GB','GB')
 const ram='RAM '+m.ram+'GB'
 const drive='SSD '+m.ssd.replace(' NVMe','').replace(' SATA','').replace(' GB','GB').replace(' TB','TB')
 const graphics=gpu==='Không kèm card rời'?'':/^(Intel UHD|Radeon Vega)/.test(gpu)?'đồ họa tích hợp '+gpu:'card '+gpu
 const specs='Máy dùng '+[cpu,graphics,ram].filter(Boolean).join(', ')+' và '+drive+'.'
 const product=m.display||s?'bộ':'cây'
 const use=chatUse(m,apps)
 let greeting='Dạ '+address+' xem thử '+product+' này nhé.'
 if(use)greeting='Dạ '+address+' '+use+' thì tham khảo '+product+' này nhé.'
 else if(s)greeting='Dạ em ghép thêm màn cho '+address+' như này nhé.'
 else if(m.display)greeting='Dạ em gửi '+address+' tham khảo bộ này nhé.'
 else if(m.uses[0]==='Văn phòng')greeting='Dạ em gửi '+address+' tham khảo mẫu văn phòng này nhé.'
 const total=chatPrice(c.total)
 let quote='Giá riêng cây là '+total+' ạ.'
 if(s){
  quote='Cây giá '+chatPrice(m.price)+', màn '+screenName(s.label,s.spec)+' giá '+chatPrice(s.price)+'. Tổng cả bộ là '+total+' ạ.'
 }else if(m.display){
  const [model,...parts]=m.display.split(' · ')
  quote='Cả bộ kèm màn '+screenName(model,parts.join(' · '))+' là '+total+' ạ.'
 }
 if(stale){
  const day=stamp(c.updated).split(' · ')[1]
  quote=s||m.display
   ? quote.replace(/ ạ\.$/,' theo giá em xem ngày '+day+' ạ.')
   : 'Riêng cây này, giá em xem trên web ngày '+day+' là '+total+' ạ.'
 }
 return [greeting+' '+specs,quote,'',adviceLinks(c)].join('\n')
}

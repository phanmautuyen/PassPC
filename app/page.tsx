'use client'
import {useState,useEffect,useRef,useMemo,type ReactNode,type CSSProperties} from 'react'
import {
 ArrowDownWideNarrow,BriefcaseBusiness,Check,ChevronDown,Clock3,Columns3,Copy,Cpu,ExternalLink,Film,
 Gamepad2,Gpu,HardDrive,Info,LayoutGrid,List,LockKeyhole,MemoryStick,Monitor,MonitorCheck,
 Paintbrush,Plus,RefreshCw,RotateCcw,Search,SearchX,SlidersHorizontal,
 Trash2,Wallet,X,AlertCircle,Computer,Box,Server,ChevronUp,Link2
} from 'lucide-react'
import {origin,items,machines,displays,purposes,tags,pretty,fullTag,fmt,money,stamp,parseInput,img,shortName,keyOf,optionOf,toggleComparison,priceChoice,initial,select,summary,displayPath,adviceLinks,type Address,type BudgetPlan,type Filter,type Choice,type Option,type Machine} from './selector'
import Advisor from './AdvisorPanel'
import {usePrices} from './usePrices'
const symbols=[BriefcaseBusiness,Gamepad2,Paintbrush,Film]
const order=[0,2,3,1]
const sources=['case-van-phong-pc-game-nhe','pc-gaming-intel','pc-gaming-amd','pc-do-hoa','pc-dung-phim-va-render','man-23-24-inch']
const groups=['PC văn phòng','Gaming Intel','Gaming AMD','PC đồ họa','Dựng phim và render','Màn hình']
const external={target:'_blank',rel:'noopener noreferrer',referrerPolicy:'no-referrer' as const}
function Out({path,children,cls=''}:{path:string,children:ReactNode,cls?:string}){
 return <a className={'out '+cls} {...external} href={origin+path}>{children}<ExternalLink size={15}/></a>
}
function Dialog({title,children,close,wide=false,variant=''}:{title:string,children:ReactNode,close:()=>void,wide?:boolean,variant?:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  const before=document.body.style.overflow
  document.body.style.overflow='hidden'
  return ()=>{el.close();document.body.style.overflow=before}
 },[])
 return <dialog ref={ref} className={(wide?'wide ':'')+variant} onCancel={close} onClick={ev=>{if(ev.target===ref.current)close()}} aria-label={title}>
  <section><div className="dialog-head"><h2>{title}</h2><button className="icon" aria-label="Đóng" onClick={close}><X/></button></div>{children}</section>
 </dialog>
}
function Filters({f,plan,change,reset,mobile=false}:{f:Filter,plan:BudgetPlan,mobile?:boolean,change:(v:Partial<Filter>)=>void,reset:()=>void}){
 const [more,expand]=useState(false)
 const [raw,setRaw]=useState<string|null>(null)
 const activeUses=[f.use,...(f.extraUses||[])].filter(Boolean)
 const availableApps=activeUses.length?activeUses.flatMap(u=>tags[u]):Object.values(tags).flat()
 const limited=availableApps.length>6
 const visible=availableApps.filter((t,i)=>!limited||more||i<6||f.apps.includes(t))
 const {screen,options,available}=plan
 function input(v:string){
  const n=/^\d{1,3}([.,]\d{1,2})?$/.test(v.trim()) ? Math.min(999999999,Math.round(Number(v.trim().replace(',','.'))*1e6)):parseInput(v)
  setRaw(v)
  change({budget:n})
 }
 function finish(){
  if(raw!==null&&/^\d{1,3}([.,]\d{1,2})?$/.test(raw.trim())&&Number(raw.replace(',','.'))>0)
   change({budget:Math.min(999999999,Math.round(Number(raw.replace(',','.'))*1000000))})
  setRaw(null)
 }
 function budget(n:number){change({budget:n});setRaw(null)}
 const range=Math.max(50000000,Math.ceil(f.budget/25000000)*25000000)
 return <div className="filters">
  <div className="filter-title"><h2><SlidersHorizontal size={20}/>Bộ lọc</h2><button className="reset" onClick={()=>{reset();expand(false);setRaw(null)}}><RotateCcw size={15}/>Đặt lại</button></div>
  <div className="block budget">
   <label htmlFor={mobile?"mobile-budget":"budget"}>{f.monitor?'Ngân sách cả bộ':'Ngân sách tối đa'}</label>
   <div className="amount"><input id={mobile?"mobile-budget":"budget"} aria-label={f.monitor?'Ngân sách cả bộ':'Ngân sách tối đa'} inputMode="numeric" value={raw??fmt(f.budget)} onChange={e=>input(e.target.value)} onBlur={finish} onFocus={e=>e.target.select()} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/><span>₫</span></div>
   <input className="range" type="range" aria-label="Điều chỉnh ngân sách" min={0} max={range} step={500000} value={f.budget} style={{'--filled':(100*f.budget/range)+'%'} as CSSProperties} onChange={e=>budget(+e.target.value)} aria-valuetext={money(f.budget)}/>
   <div className="presets">{[10,15,20,25,30].map(n=><button key={n} onClick={()=>budget(n*1e6)} aria-pressed={f.budget===n*1e6}>{n}tr</button>)}</div>
   {screen&&<div className="allocation">
    <div><span>Màn hình</span><b>{money(screen.price)}</b></div>
    <div><span>Còn cho cây PC</span><b>{money(available!)}</b></div>
   </div>}
   {plan.included&&<small className="rule">Giá bộ đã bao gồm màn hình.</small>}
  </div>
  <div className="block"><div className="block-head"><h3>Nhu cầu sử dụng</h3>{!f.use&&<small>Tất cả</small>}</div>
   <div className="purpose">{order.map(i=>{const P=symbols[i],label=purposes[i]
    return <button key={label} aria-pressed={activeUses.includes(label)} onClick={()=>{expand(false);change({use:activeUses.length===1&&label===f.use?'':label,extraUses:[],apps:[]})}}><P size={21}/>{label}</button>
   })}</div>
  </div>
  <div className="block"><div className="block-head"><h3>{activeUses.length!==1?'Game và phần mềm':f.use==='Gaming'?'Game thường chơi':'Phần mềm sử dụng'}</h3>{f.apps.length>0&&<button className="reset" onClick={()=>change({apps:[]})}>Bỏ chọn</button>}</div>
   <div className="chips">{visible.map(t=><button key={t} title={fullTag(t)} aria-pressed={f.apps.includes(t)} onClick={()=>change({apps:f.apps.includes(t)?f.apps.filter(a=>a!==t):[...f.apps,t]})}>{f.apps.includes(t)&&<Check size={14}/>}{pretty(t)}</button>)}
    {limited&&<button className="see-more" onClick={()=>expand(!more)} aria-expanded={more}>{more?'Thu gọn':'Thêm'}{more?<ChevronUp size={14}/>:<ChevronDown size={14}/>}</button>}
   </div>
   {f.apps.length>1&&<small className="rule">Khớp tất cả lựa chọn.</small>}
  </div>
  <div className="block buying"><h3>Hình thức mua</h3>
   <div className="purchase">{[0,1].map(i=>{const Icon=i?Monitor:Computer
    return <button key={i} aria-pressed={!!i===!!f.monitor} onClick={()=>change({monitor:i?f.monitor||displays[0].id:0})}><Icon size={19}/>{i?'Kèm màn hình':'Chỉ cây PC'}<span className="radio"/></button>
   })}</div>
   {f.monitor!==0&&<div className="screen-select"><label htmlFor={mobile?"mobile-monitor":"monitor"}>Chọn màn hình</label>
    <div className="select"><select id={mobile?"mobile-monitor":"monitor"} value={f.monitor} onChange={e=>change({monitor:+e.target.value})}>
     <option value={-1}>Chỉ xem bộ có sẵn màn</option>
     {options.map(d=><option key={d.id} value={d.id}>{d.spec.split(' · ')[0]} {d.label} · {money(d.price)}</option>)}
    </select><ChevronDown size={16}/></div>
    {screen?<div className="screen-info"><Out path={screen.path}>{screen.label}</Out><span>{screen.spec}</span><span className="screen-cap">Cây tối đa {money(available!)}</span></div>:<small>Giá bộ đã gồm màn của Hoàng Long.</small>}
   </div>}
  </div>
 </div>
}
function Picture({m}:{m:Machine}){
 return <div className="picture" data-case={m.photo}><img src={img(m)} alt={'Ảnh minh họa vỏ máy '+m.enclosure} loading="lazy" /></div>
}
function Specs({m}:{m:Machine}){
 return <dl className="specs">{[
  [Cpu,'CPU',m.cpu],[Gpu,'VGA',m.gpu],[MemoryStick,'RAM',m.ram+' GB '+m.ddr],[HardDrive,'SSD',m.ssd]
 ].map(([icon,n,v])=>{const Icon=icon as typeof Cpu;return <div key={n as string}><dt><Icon size={17}/>{n as string}</dt><dd>{v as string}</dd></div>})}</dl>
}
function CompareToggle({active,toggle}:{active:boolean,toggle:()=>void}){
 return <button className="compare-toggle" aria-pressed={active} onClick={toggle}><span className="tick">{active&&<Check size={13} strokeWidth={3}/>}</span>{active?'Đã chọn':'So sánh'}</button>
}
function Balance({amount}:{amount:number}){
 return <span className={'balance'+(amount<0?' over':'')}><Wallet size={15}/>{amount>=0?'Còn lại ':'Vượt '}{money(Math.abs(amount))}</span>
}
function Card({c,selected,toggle,open,copy,stale}:{c:Choice,selected:boolean,toggle:()=>void,open:()=>void,copy:()=>void,stale:boolean}){
 const m=c.machine,s=c.screen
 return <article className={'card'+(selected?' chosen':'')}>
  <div className="photo">
    <button className="photo-open" aria-label={'Xem chi tiết '+m.sku} onClick={open}><Picture m={m}/></button>
    <span className="badge">{m.uses[0]==='Gaming'?<Gamepad2/>:m.uses[0]==='Đồ họa'?<Paintbrush/>:<BriefcaseBusiness/>}{m.uses[0]}</span>
    <button className="icon copier" title={displayPath(c)?"Sao chép tin tư vấn kèm link cây và màn hình":"Sao chép tin tư vấn kèm link cây PC"} aria-label={'Sao chép tin tư vấn '+m.sku} onClick={copy}><Copy size={16}/></button>
  </div>
  <div className="card-inner">
   <div className="identity"><button className="name" onClick={open}>{shortName(m)}</button><div className="sku">Mã {m.sku}{stale&&<span className="caution">Giá cũ</span>}</div></div>
   <Specs m={m}/>
   {s&&<div className="screen-line"><Out path={s.path}>{s.label} · {s.spec.split(' · ')[0]}</Out><small>{money(m.price)} + {money(s.price)}</small></div>}
   {m.display&&<div className="screen-line">{m.displayPath?<Out path={m.displayPath}>Màn hình đi kèm</Out>:<span>Đã gồm màn hình</span>}<small>{m.display}</small></div>}
   <div className="cost"><strong>{money(c.total)}</strong><Balance amount={c.remaining}/></div>
  </div>
  <div className="card-end"><CompareToggle active={selected} toggle={toggle}/><Out path={m.path}>{m.display?'Xem bộ PC':'Xem cây PC'}</Out></div>
 </article>
}
function ModalDetails({c,busy,verify,copy,chosen,toggle,stale}:{c:Choice,busy:string,verify:()=>void,copy:(linksOnly?:boolean)=>void,chosen:boolean,toggle:()=>void,stale:boolean}){
 const {machine:m,screen:s}=c
 return <div className="detail modal-content">
  <div className="detail-hero"><Picture m={m}/><div><h2>{shortName(m)}</h2><div className="sku">Mã {m.sku}</div><strong>{money(c.total)}</strong><Balance amount={c.remaining}/></div></div>
  <Specs m={m}/>
  <div className="extra"><div><Server size={17}/>Mainboard</div><span>{m.board}</span></div>
  <div className="extra"><div><Box size={17}/>Vỏ máy</div><Out path={m.photoSource}>{m.enclosure}</Out></div>
  <div className="lineprice"><div><Out path={m.path}>{m.display?'Bộ PC kèm màn':'Cây PC'} · {m.sku}</Out><small>{stamp(m.time)}</small></div><b>{money(m.price)}</b></div>
  {m.display&&<div className="lineprice"><div>{m.displayPath?<Out path={m.displayPath}>{m.display}</Out>:m.display}<small>Giá bộ đã bao gồm màn hình này.</small></div></div>}
  {s&&<div className="lineprice"><div><Out path={s.path}>{s.label}</Out><small>{s.spec}</small><small>{stamp(s.time)}</small></div><b>{money(s.price)}</b></div>}
  {s&&<p>Giá ghép từ hai sản phẩm bán riêng. Cần kiểm tra cổng kết nối và cáp đi kèm.</p>}
  {stale&&<p className="caution">Giá chưa được cập nhật lại. Kiểm tra đường dẫn trước khi báo khách.</p>}
  <div className="detail-tools"><button className="reset" disabled={!!busy} onClick={verify}><RefreshCw size={15} className={busy?'spin':''}/>{busy||'Kiểm tra lại giá'}</button>
   <button className="reset" onClick={()=>copy(true)}><Link2 size={16}/>Chỉ sao chép link</button>
  </div>
  <div className="evidence"><h3>Thông tin từ Hoàng Long</h3><p>Nhóm nhu cầu gồm {m.uses.join(', ').toLowerCase()}.</p>
   {m.mentions.length>0&&<p><b>Mô tả sản phẩm</b> · {m.mentions.map(fullTag).join(', ')}</p>}
   {m.tags.some(t=>!m.mentions.includes(t))&&<p><Out path={m.art}>Ảnh sản phẩm</Out> · {m.tags.filter(t=>!m.mentions.includes(t)).map(fullTag).join(', ')}</p>}
   <small>Tên game và ứng dụng chỉ dùng để lọc mẫu. Không cam kết FPS, khả năng chạy ở thiết lập cụ thể hay tồn kho. Ảnh vỏ máy chỉ để minh họa.</small>
  </div>
  <div className="actions"><CompareToggle active={chosen} toggle={toggle}/><button className="primary" onClick={()=>copy()}><Copy size={17}/>Sao chép tư vấn</button></div>
 </div>
}
function Comparison({list,toggle,clear,copy,close,isStale}:{list:Choice[],toggle:(c:Choice)=>void,clear:()=>void,copy:(c:Choice,linksOnly?:boolean)=>void,close:()=>void,isStale:(c:Choice)=>boolean}){
 const [diff,onlyDiff]=useState(false)
 const rows:[string,(c:Choice)=>string][]=[
  ['CPU',c=>c.machine.cpu],['VGA',c=>c.machine.gpu],['RAM',c=>c.machine.ram+' GB '+c.machine.ddr],['SSD',c=>c.machine.ssd],
  ['Mainboard',c=>c.machine.board],['Vỏ máy',c=>c.machine.enclosure],
  ['Màn hình',c=>c.machine.display||(c.screen?c.screen.label+' · '+c.screen.spec:'Không kèm')],
  ['Giá cây',c=>c.machine.display?'Tính theo bộ':money(c.machine.price)],
  ['Giá màn',c=>c.machine.display?'Đã gồm trong bộ':c.screen?money(c.screen.price):'—']
 ]
 return list.length?<div className="comparison">
  <div className="compare-bar">{list.length>1?<label><input type="checkbox" checked={diff} onChange={e=>onlyDiff(e.target.checked)}/>Chỉ hiện điểm khác nhau</label>:<span>Chọn thêm một cấu hình để đối chiếu.</span>}<button className="plain" onClick={clear}><Trash2 size={16}/>Xóa tất cả</button></div>
  <div className="table-scroll"><table style={{'--cols':list.length} as CSSProperties}><thead><tr>
   <th>Cấu hình</th>{list.map(c=><th key={c.key}><button className="icon remove" aria-label={'Bỏ '+c.machine.sku} onClick={()=>toggle(c)}><X size={17}/></button><Picture m={c.machine}/>{shortName(c.machine)}<small>{c.machine.sku}</small></th>)}
  </tr></thead><tbody>
   <tr><th>Tổng giá</th>{list.map(c=><td key={c.key}><strong>{money(c.total)}</strong><Balance amount={c.remaining}/></td>)}</tr>
   {rows.filter(([,get])=>!diff||list.length===1||new Set(list.map(get)).size>1).map(([key,get])=><tr key={key}><th>{key}</th>{list.map(c=><td key={c.key}>{get(c)}</td>)}</tr>)}
   <tr><th>Cập nhật giá</th>{list.map(c=><td key={c.key}><small>PC · {stamp(c.machine.time)}</small>{c.screen&&<small>Màn · {stamp(c.screen.time)}</small>}{isStale(c)&&<small className="caution">Cần kiểm tra giá</small>}</td>)}</tr>
   <tr><th>Nguồn</th>{list.map(c=>{
    const path=displayPath(c)
    return <td key={c.key}><div className="source-buttons">
     <Out path={c.machine.path}>{c.machine.display?'Bộ PC kèm màn':'Cây PC'}</Out>
     {path&&<Out path={path}>Màn hình</Out>}
     <button className="reset" onClick={()=>copy(c,true)}><Link2 size={15}/>Chỉ sao chép link</button>
     <button className="reset" onClick={()=>copy(c)}><Copy size={15}/>Sao chép tư vấn</button>
    </div></td>
   })}</tr>
  </tbody></table></div>
  <div className="compare-foot"><small>Giá tham khảo, không xác nhận tồn kho hay FPS.</small>{list.length<3&&<button className="primary" onClick={close}><Plus size={17}/>Thêm cấu hình</button>}</div>
 </div>:<div className="empty"><Columns3 size={36}/><h2>Chưa chọn cấu hình</h2><p>Tích vào “So sánh” trên 2 hoặc 3 cấu hình để xem cạnh nhau.</p><button className="primary" onClick={close}>Chọn cấu hình</button></div>
}
export default function Home(){
 const [f,setF]=useState<Filter>(initial)
 const [listView,setList]=useState(false)
 const [limit,setLimit]=useState(12)
 const [selection,setSelection]=useState<Option[]>([])
 const [modal,setModal]=useState('')
 const [detail,setDetail]=useState<Option|null>(null)
 const [address,setAddress]=useState<Address>('anh')
 const [message,notify]=useState('')
 const [fallback,setFallback]=useState('')
 const notice=useRef<ReturnType<typeof setTimeout>|null>(null)
 const search=useRef<HTMLInputElement>(null)
 const {prices,busy,refresh,missed,old}=usePrices()
 const {matched,cheapest,plan}=useMemo(()=>select(f,prices),[f,prices])
 const selected=selection.map(o=>priceChoice(o,f.budget,prices))
 const active=detail?priceChoice(detail,f.budget,prices):null
 const currentMonitor=plan.screen
 const cheaperScreen=useMemo(()=>{
  if(!f.monitor||matched.length)return null
  return plan.options.filter(d=>!currentMonitor||d.price<currentMonitor.price)
   .sort((a,b)=>a.price-b.price)
   .find(d=>select({...f,monitor:d.id},prices).matched.length>0)??null
 },[f,matched,plan,currentMonitor,prices])
 const priceTimes=items.map(p=>prices[p.id]?.time??p.time)
 const mostRecent=Math.max(...priceTimes),earliest=Math.min(...priceTimes)
 const mixed=mostRecent-earliest>60000
 const has=(c:Choice)=>selection.some(o=>keyOf(o)===c.key)
 const isStale=(c:Choice)=>missed.includes(c.machine.id)||!!(c.screen&&missed.includes(c.screen.id))||old&&Date.now()-c.updated>86400000
 function toast(msg:string){
  notify(msg);if(notice.current)clearTimeout(notice.current)
  notice.current=setTimeout(()=>notify(''),4200)
 }
 function change(next:Partial<Filter>){setF(prev=>({...prev,...next}));setLimit(12)}
 function reset(){change({...initial,budget:f.budget,use:''})}
 function close(){setModal('');setFallback('')}
 function toggle(c:Choice){
  const next=toggleComparison(selection,optionOf(c))
  if(next===selection)return toast('Đã chọn đủ 3 cấu hình. Hãy bỏ một mẫu để thêm mẫu khác.')
  setSelection(next)
 }
 async function copy(c:Choice,linksOnly=false){
  const txt=linksOnly?adviceLinks(c):summary(c,{address,apps:f.apps,stale:isStale(c)})
  const label=displayPath(c)?'link cây PC và màn hình':'link cây PC'
  try{
   await navigator.clipboard.writeText(txt)
   toast('Đã sao chép '+(linksOnly?'':'tin tư vấn kèm ')+label)
  }
  catch{setFallback(txt)}
 }
 useEffect(()=>{
  const keydown=(e:KeyboardEvent)=>{
   if(e.key==='/'&&!modal&&!['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement).tagName)){
    e.preventDefault();search.current?.focus()
   }
  }
  window.addEventListener('keydown',keydown)
  return ()=>window.removeEventListener('keydown',keydown)
 },[modal])
 const filters=<Filters f={f} plan={plan} change={change} reset={reset}/>
 const noticeEl=message&&<div className="toast" role="status">{message}</div>
 const mobileCount=Number(!!f.use)+f.apps.length+Number(!!f.monitor)
 return <>
  <header><div className="wrap head">
   <div className="brand"><img src="/favicon.svg" width="40" height="40" alt=""/><span>Hoàng Long <b>Computer</b></span></div>
   <div className="search"><Search size={19}/><input ref={search} aria-label="Tìm cấu hình" placeholder="Tìm mã PC, CPU, card đồ họa..." value={f.query} onChange={e=>change({query:e.target.value})} onKeyDown={e=>{if(e.key==='Escape')change({query:''})}}/>{f.query?<button aria-label="Xóa tìm kiếm" onClick={()=>change({query:''})}><X size={17}/></button>:<kbd>/</kbd>}</div>
   <div className="head-actions"><span className="lock"><LockKeyhole size={16}/>Riêng tư</span><button className="primary compare-button" onClick={()=>setModal('compare')}><Columns3 size={19}/>So sánh <b>{selected.length}</b></button></div>
  </div></header>
  <main className="wrap">
   <div className="intro"><h1>Chọn cấu hình PC</h1>
    <div className="message-tools">
     <label className="address">Xưng hô
      <span className="select"><select aria-label="Cách xưng hô trong tin tư vấn" value={address} onChange={e=>setAddress(e.target.value as Address)}>
       <option value="anh">Anh</option><option value="chị">Chị</option><option value="mình">Mình</option>
      </select><ChevronDown size={15}/></span>
     </label>
    <div className="status"><Clock3 size={16}/><span>{busy||((mixed?'Cập nhật gần nhất ':'Giá cập nhật ')+stamp(mostRecent))}</span><button disabled={!!busy} className="icon" title="Cập nhật giá từ Hoàng Long" aria-label="Cập nhật giá" onClick={async()=>toast(await refresh())}><RefreshCw size={17} className={busy?'spin':''}/></button></div>
    </div>
   </div>
   <Advisor isStale={isStale} address={address} setAddress={setAddress} prices={prices} apply={next=>change(next)} onNew={()=>{change(initial);setSelection([]);setAddress("anh")}} manualCopy={setFallback} toast={toast}/>
   {(missed.length>0||old)&&!busy&&<div className="warning"><AlertCircle size={18}/>{missed.length===items.length?'Chưa kết nối được với Hoàng Long. Đang dùng bảng giá đã lưu.':missed.length?'Có '+missed.length+' sản phẩm chưa lấy được giá mới.':'Có giá đã cập nhật hơn 24 giờ trước.'} Các mục “Giá cũ” cần kiểm tra lại trên trang sản phẩm.</div>}
   <div className="workspace">
    <aside>{filters}<button className="source-link" onClick={()=>setModal('sources')}><Info size={16}/>Nguồn giá và cách lọc</button></aside>
    <section className="results" aria-label="Danh sách cấu hình">
     <div className="mobile-quick"><button onClick={()=>setModal('filters')}><SlidersHorizontal size={17}/>Bộ lọc {mobileCount>0&&'('+mobileCount+')'}</button><button onClick={()=>setModal('filters')}>{money(f.budget)}<ChevronDown size={15}/></button><button className="icon" aria-label="Nguồn giá" onClick={()=>setModal('sources')}><Info size={18}/></button></div>
     <div className="tools">
      <h2 aria-live="polite"><span>{matched.length}</span> cấu hình<span className="desktop-text"> phù hợp</span><button className="icon explain" aria-label="Xem cách lọc" title="Nguồn giá và cách lọc" onClick={()=>setModal('sources')}><Info size={16}/></button></h2>
      <div className="ordering">
       <div className="select sort"><ArrowDownWideNarrow size={17}/><select value={f.sort} aria-label="Sắp xếp cấu hình" onChange={e=>change({sort:e.target.value})}>
        <option value="near">Sát ngân sách</option><option value="low">Giá thấp trước</option><option value="ram">RAM cao trước</option>
       </select><ChevronDown size={16}/></div>
       <div className="views"><button title="Dạng lưới" aria-label="Dạng lưới" aria-pressed={!listView} onClick={()=>setList(false)}><LayoutGrid size={18}/></button><button title="Dạng danh sách" aria-label="Dạng danh sách" aria-pressed={listView} onClick={()=>setList(true)}><List size={20}/></button></div>
      </div>
     </div>
     {f.monitor!==0&&<div className="package" aria-live="polite">
      {currentMonitor?<div className="budget-summary">
       <div><span>Ngân sách cả bộ</span><strong>{money(plan.total)}</strong></div>
       <div><Out path={currentMonitor.path}>{currentMonitor.label}</Out><strong>{money(currentMonitor.price)}</strong></div>
       <div><span>{currentMonitor.price>plan.total?'Riêng màn đã vượt':'Cây PC tối đa'}</span>
        <strong className={currentMonitor.price>plan.total?'caution':''}>{money(currentMonitor.price>plan.total?currentMonitor.price-plan.total:plan.available!)}</strong></div>
      </div>:<><MonitorCheck size={19}/><div>Ngân sách cả bộ <b>{money(plan.total)}</b>. Giá niêm yết đã gồm màn hình.</div></>}
     </div>}
     <div className={'cards'+(listView?' list-mode':'')}>
      {matched.slice(0,limit).map(c=><Card key={c.key} c={c} selected={has(c)} toggle={()=>toggle(c)} open={()=>{setDetail(optionOf(c));setModal('detail')}} copy={()=>copy(c)} stale={isStale(c)}/>)}
     </div>
     {!matched.length&&<div className="empty no-match"><SearchX size={39}/><h2>Chưa có cấu hình phù hợp</h2>
      {cheapest!==null?<><p>Với các lựa chọn này, {f.monitor?'bộ rẻ nhất':'cây rẻ nhất'} có giá <b>{money(cheapest)}</b>, vượt ngân sách {money(cheapest-f.budget)}.</p>
       {!f.monitor&&<button className="primary" onClick={()=>change({budget:cheapest})}>Nâng lên {money(cheapest)}</button>}</>
       :<p>Chưa có mẫu đã xác minh khớp tất cả tiêu chí. Thử bỏ bớt lựa chọn hoặc đổi từ khóa.</p>}
      {cheaperScreen&&<button className="primary" onClick={()=>change({monitor:cheaperScreen.id})}>Ghép màn {cheaperScreen.label} · {money(cheaperScreen.price)}</button>}
      {!!f.apps.length&&<button className="reset" onClick={()=>change({apps:[]})}>Bỏ chọn game và phần mềm</button>}
      {f.monitor!==0?<button className="plain" onClick={()=>change({monitor:0})}>Xem riêng cây trong {money(f.budget)}</button>:<button className="plain" onClick={reset}><RotateCcw size={15}/>Đặt lại bộ lọc</button>}</div>}
     {matched.length>limit&&<button className="load" onClick={()=>setLimit(l=>l+12)}>Xem thêm {Math.min(matched.length-limit,12)} cấu hình<ChevronDown size={16}/></button>}
     <footer>Nguồn <Out path="/">hoanglongcomputer.vn</Out> · Giá tham khảo theo giờ Việt Nam. Không cam kết tồn kho hay FPS.</footer>
    </section>
   </div>
  </main>
  {selected.length>0&&<><div className="clearance"/><div className="tray"><div className="wrap tray-body">
   <div className="tray-list">{selected.map(c=><div className="mini" key={c.key}><Picture m={c.machine}/><div>{c.machine.sku}<small>{money(c.total)}{(c.screen||c.machine.display)?' · Có màn':''}</small></div><button className="icon" aria-label={'Bỏ chọn '+c.machine.sku} onClick={()=>toggle(c)}><X size={16}/></button></div>)}</div>
   <div className="tray-actions"><button className="plain" onClick={()=>setSelection([])}>Bỏ chọn</button><button className="primary" onClick={()=>setModal('compare')}><Columns3 size={18}/>{selected.length<2?'Đã chọn 1/3':'So sánh ('+selected.length+')'}</button></div>
  </div></div></>}
  {modal==='filters'&&<Dialog title="Bộ lọc" close={close} variant="filter-dialog"><Filters mobile f={f} plan={plan} change={change} reset={reset}/><div className="apply"><button className="primary" onClick={close}>Xem {matched.length} cấu hình</button></div></Dialog>}
  {modal==='compare'&&<Dialog title={'So sánh cấu hình ('+selected.length+'/3)'} close={close} wide={!!selected.length}><Comparison list={selected} toggle={toggle} clear={()=>{setSelection([]);close()}} copy={copy} close={close} isStale={isStale}/>{noticeEl}</Dialog>}
  {modal==='detail'&&active&&<Dialog title="Chi tiết cấu hình" close={close}><ModalDetails c={active} busy={busy} verify={async()=>toast(await refresh([active.machine.id,...(active.screen?[active.screen.id]:[])]))} copy={linksOnly=>copy(active,linksOnly)} chosen={has(active)} toggle={()=>toggle(active)} stale={isStale(active)}/>{noticeEl}</Dialog>}
  {modal==='sources'&&<Dialog title="Nguồn giá và cách lọc" close={close}><div className="modal-content about">
   <h3>Dữ liệu Hoàng Long Computer</h3><p>Danh sách chọn lọc gồm {machines.length} PC và {displays.length} màn hình. Thông số đã đối chiếu ngày 16/12/2026. Nhấn vào ảnh hoặc tên cấu hình để xem chi tiết và thời điểm kiểm tra từng món theo giờ Việt Nam.</p>
   <div className="catalog-links">{sources.map((s,i)=><Out key={s} path={'/'+s}>{groups[i]}</Out>)}</div>
   <h3>Giá và ngân sách</h3><p>Nút làm mới kiểm tra giá niêm yết theo đúng đường dẫn, mã và tên sản phẩm. Khi mở lại sau một giờ, trang thử làm mới giá. Nếu không xác minh được, giá cũ sẽ có cảnh báo. Khi chọn kèm màn hình, ngân sách nhập vào là mức tối đa cho cả bộ. Giá màn rời được trừ trước khi lọc cây. Với bộ có sẵn màn, trang dùng nguyên giá bộ. Chi phí dịch vụ và phí phát sinh chưa được tính.</p>
   <h3>Game và ứng dụng</h3><p>Nhu cầu dựa trên danh mục, tên, mô tả hoặc hình ảnh của Hoàng Long. Các nhãn game và phần mềm lấy từ mô tả hoặc biểu tượng trên ảnh sản phẩm. Chọn nhiều nhãn để tìm mẫu có đủ các nhãn đó. Bấm lại vào nhu cầu đang chọn để xem tất cả.</p>
   <p>Ảnh vỏ máy chỉ minh họa. Cần xác nhận cấu hình, giá và tình trạng hàng trước khi chốt. Không cam kết hiệu năng, FPS hoặc phần mềm cài sẵn.</p>
  </div></Dialog>}
  {fallback&&<Dialog title="Sao chép nội dung" close={()=>setFallback('')}><div className="modal-content"><p>Trình duyệt chưa cho phép sao chép tự động. Chọn và sao chép nội dung bên dưới.</p><textarea readOnly autoFocus onFocus={e=>e.target.select()} value={fallback}/></div></Dialog>}
  {!modal&&noticeEl}
 </>
}

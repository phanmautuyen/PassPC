'use client'
import {useMemo,useState,useRef,useEffect} from 'react'
import {Check,Copy,ChevronDown,ChevronUp,MessageSquareText,MessagesSquare,BookOpen,ArrowRight,RotateCcw,Search,X,ClipboardList,ShieldCheck,PenLine,ExternalLink} from 'lucide-react'
import {analyse,advisorFilter,displayFor,followUp,fold,type Analysis,type Purchase} from './advisor'
import {templates,phrase} from './replies'
import {displays,tags,select,fmt,money,pretty,parseInput,img,shortName,stamp,origin,type Choice,type Address,type Filter} from './selector'
import type {PriceBook} from './price-reader'

type Props={
 isStale:(c:Choice)=>boolean,address:Address,setAddress:(v:Address)=>void,prices:PriceBook,apply:(f:Filter)=>void,
 onNew:()=>void,manualCopy:(v:string)=>void,toast:(v:string)=>void
}
const example='Anh có 15tr cả màn 24 inch, chơi Liên Minh với Valorant.'
const buyNames:Record<Purchase,string>={unknown:'Chưa rõ',tower:'Chỉ cây PC',screen:'Kèm màn hình',bundle:'Bộ có sẵn màn'}
function AddressSelect({address,setAddress}:Pick<Props,'address'|'setAddress'>){
 return <div className="say-as" aria-label="Xưng hô với khách" role="group">
 {(['anh','chị','mình'] as const).map(v=><button key={v} aria-pressed={address===v} onClick={()=>setAddress(v)}>{v==='anh'?'Anh':v==='chị'?'Chị':'Mình'}</button>)}
 </div>
}
function Reply({value,copy,label}:{value:string,copy:(s:string)=>Promise<boolean>,label:string}){
 const [editing,edit]=useState(false)
 const [draft,setDraft]=useState(value)
 const [done,mark]=useState(false)
 useEffect(()=>{if(done){const t=setTimeout(()=>mark(false),2100);return ()=>clearTimeout(t)}},[done])
 return <div className="reply">
  {editing?<textarea aria-label={'Sửa '+label} autoFocus rows={3} value={draft} onChange={e=>{setDraft(e.target.value);mark(false)}}/>:<p>{draft}</p>}
  <div className="reply-actions">
   {editing?<button onClick={()=>{setDraft(value);edit(false);mark(false)}}>Khôi phục</button>:<button onClick={()=>edit(true)}><PenLine size={15}/>Sửa</button>}
   <button className="copy-reply" disabled={!draft.trim()} aria-label={'Sao chép '+label} onClick={async()=>{mark(await copy(draft.trim()))}}>
    {done?<Check size={15}/>:<Copy size={15}/>}{done?'Đã sao chép':'Sao chép'}
   </button>
  </div>
 </div>
}
function QuickMatch({c,stale}:{c:Choice,stale:boolean}){
 const m=c.machine
 return <div className="quick-match">
  <div className="quick-match-title"><span>Sát ngân sách nhất</span><small className={stale?'caution':''}>{stale?'Giá cũ · ':''}{stamp(c.updated)}</small></div>
  <div className="quick-model">
   <img src={img(m)} width="62" height="68" alt=""/>
   <div><a href={origin+m.path} target="_blank" rel="noopener noreferrer">{shortName(m)}<ExternalLink size={14}/></a>
    <small>{m.gpu} · RAM {m.ram} GB · SSD {m.ssd}</small>
    {c.screen?<a href={origin+c.screen.path} target="_blank" rel="noopener noreferrer">Màn {c.screen.label}<ExternalLink size={13}/></a>:m.display?<small>Kèm {m.display}</small>:<small>Giá riêng cây</small>}
   </div>
  </div>
  <div className="quick-total"><b>{money(c.total)}</b><span>Còn lại {money(c.remaining)}</span></div>
 </div>
}
function budgetInput(value:string){
 const v=value.trim()
 return /^\d{1,3}(?:[.,]\d{1,3})?$/.test(v)?Math.round(Number(v.replace(',','.'))*1e6):parseInput(v)
}
export default function Advisor({isStale,address,setAddress,prices,apply,onNew,manualCopy,toast}:Props){
 const [pane,open]=useState<'paste'|'library'|''>('')
 const [raw,setRaw]=useState('')
 const [edits,patch]=useState<Partial<Analysis>>({})
 const [amount,setAmount]=useState<string|null>(null)
 const [pick,pickScreen]=useState<number|null>(null)
 const [group,setGroup]=useState('')
 const [lookup,search]=useState('')
 const [applied,flag]=useState(false)
 const input=useRef<HTMLTextAreaElement>(null)
 const tools=useRef<HTMLDivElement>(null)
 const detected=useMemo(()=>analyse(raw,tags),[raw])
 const a:Analysis={...detected,...edits}
 const monitor=pick??displayFor(a,displays,prices)
 const panelFilter=advisorFilter(a,monitor??0)
 const hasData=!!raw.trim()||Object.keys(edits).length>0
 const needsUse=a.localAI&&!a.uses.length
 const ready=!!(hasData&&a.budget&&monitor!==null&&!a.other&&!needsUse)
 const results=ready?select(panelFilter,prices).matched:[]
 const count=results.length
 const top=results[0]
 const question=hasData?followUp(a,address):''
 const suggest=a.noContact?'chat':a.intent||(a.contacted?'chat':raw?'discover':'contact')
 const q=fold(lookup.trim())
 const groups=templates.filter(t=>!q||fold([t.name,t.keywords,...t.messages].join(' ')).includes(q))
 const active=groups.find(t=>t.id===(group||suggest))??groups[0]
 const available=Object.entries(tags).flatMap(([key,list])=>a.uses.length&&!a.uses.includes(key)?[]:list)
 const spec=[a.size?a.size+'″':'',a.resolution,a.hz?a.hz+' Hz':''].filter(Boolean).join(' · ')
 useEffect(()=>{if(pane==='paste')input.current?.focus({preventScroll:true})},[pane])
 function update(change:Partial<Analysis>){patch({...edits,...change});flag(false)}
 function changeText(v:string){
  setRaw(v);setAmount(null);patch({});pickScreen(null);flag(false);setGroup('');search('')
  const target=analyse(v,tags).address
  if((target==='chị'||target==='anh')&&target!==detected.address)setAddress(target)
 }
 function clear(){
  changeText('');onNew();open('paste')
  input.current?.focus()
 }
 function showLibrary(){
  setGroup('');search('');open(pane==='library'?'':'library')
 }
 function toggleNeed(u:string){
  const uses=a.uses.includes(u)?a.uses.filter(v=>v!==u):[...a.uses,u]
  const apps=a.apps.filter(app=>uses.some(k=>tags[k].includes(app)))
  update({uses,apps,hasGame:apps.some(v=>tags.Gaming.includes(v))||a.hasGame&&a.more.length>0,hasApp:apps.some(v=>!tags.Gaming.includes(v))||a.hasApp&&a.more.length>0})
 }
 function toggleApp(app:string){
  const apps=a.apps.includes(app)?a.apps.filter(v=>v!==app):[...a.apps,app]
  const uses=a.uses.length?a.uses:Object.keys(tags).filter(k=>tags[k].includes(app))
  update({apps,uses,hasGame:apps.some(v=>tags.Gaming.includes(v))||a.hasGame&&a.more.length>0,hasApp:apps.some(v=>!tags.Gaming.includes(v))||a.hasApp&&a.more.length>0})
 }
 async function copy(value:string){
  try{await navigator.clipboard.writeText(value);return true}
  catch{manualCopy(value);return false}
 }
 function go(){
  if(!ready)return
  apply(panelFilter);flag(true);open('')
  toast(count?'Đã áp dụng bộ lọc từ tin khách':'Đã lọc theo tin khách. Chưa có mẫu khớp các tiêu chí.')
  requestAnimationFrame(()=>tools.current?.scrollIntoView({block:'nearest'}))
 }
 return <div className={'advisor'+(pane?' expanded':'')+(pane==='paste'&&hasData&&!applied?' pending-filter':'')} ref={tools}>
  <div className="ad-top">
   <button className="ad-tab ad-paste" aria-expanded={pane==='paste'} onClick={()=>open(pane==='paste'?'':'paste')}>
    <span className="ad-mark"><MessageSquareText size={20}/></span>
    {hasData?'Tin khách':'Dán tin khách'}{pane==='paste'?<ChevronUp size={16}/>:<ChevronDown size={16}/>}
   </button>
   <div className="ad-entry">
    <textarea id="customer-message" ref={input} aria-label="Tin nhắn của khách"
     rows={raw&&pane==='paste'?2:1} maxLength={4000} spellCheck={false} autoComplete="off"
     placeholder="Dán tin nhắn của khách vào đây…" value={raw}
     onFocus={()=>{if(hasData)open('paste')}}
     onChange={e=>{changeText(e.target.value);open('paste')}}
     onKeyDown={e=>{if(e.key==='Escape'&&!e.nativeEvent.isComposing){open('');e.currentTarget.blur()}}}/>
    {hasData&&<div className="ad-hint">{(applied?'Tin đã dùng để lọc':'Đang soạn')+' · '+[a.budget?money(a.budget):'Chưa có ngân sách',...a.uses,...a.apps.map(pretty)].join(' · ')}</div>}
   </div>
   {hasData&&<button className="new-customer reset" onClick={clear}><RotateCcw size={15}/>Khách mới</button>}
   <button className="ad-tab ad-library" onClick={showLibrary} aria-expanded={pane==='library'}><BookOpen size={18}/>Kho tin nhắn{pane==='library'?<ChevronUp size={15}/>:<ChevronDown size={15}/>}</button>
  </div>
  {pane==='paste'&&<div className="ad-content">
   <div className="ad-left">
    <div className="ad-row">
    <small className="ad-privacy"><ShieldCheck size={15}/>Chỉ xử lý trong tab này. Không lưu tin khách hay tự gửi tin.</small>
    {raw?<button className="reset" onClick={()=>{changeText('');input.current?.focus()}}><X size={15}/>Xóa tin</button>:<button className="reset" onClick={()=>changeText(example)}>Thử ví dụ</button>}</div>
    {hasData&&<>
     <div className="ad-fields">
      <label>Ngân sách tối đa
       <span className="ad-money"><input aria-label="Ngân sách từ tin khách" placeholder="VD 15tr" value={amount??(a.budget?fmt(a.budget):'')} onFocus={e=>e.target.select()} onChange={e=>{setAmount(e.target.value);update({budget:budgetInput(e.target.value),info:''})}} onBlur={()=>setAmount(null)}/>₫</span>
      </label>
      <label>Hình thức mua<span className="ad-select"><select aria-label="Hình thức mua từ tin khách" value={a.buy} onChange={e=>{update({buy:e.target.value as Purchase});pickScreen(null)}}>
       {Object.entries(buyNames).map(([v,name])=><option key={v} value={v}>{name}</option>)}</select><ChevronDown size={16}/></span>
      </label>
     </div>
     {a.info&&<small className="ad-note">{a.info}</small>}
     {a.buy==='unknown'&&!a.other&&<small className="ad-note">Chưa rõ có lấy màn. Tạm xem riêng cây khi lọc.</small>}
     {a.buy==='screen'&&<label className="monitor-field">Màn hình {spec&&'· '+spec}
      <span className="ad-select"><select aria-label="Màn hình dự kiến" value={monitor??''} onChange={e=>{pickScreen(+e.target.value);flag(false)}}>
       <option value="" disabled>Chưa có màn khớp. Chọn mẫu khác</option>
       {displays.map(d=><option key={d.id} value={d.id}>{d.label} · {d.spec} · {money(prices[d.id]?.price??d.price)}</option>)}
      </select><ChevronDown size={16}/></span>
      {pick===null&&monitor!==null&&<small>Đề xuất màn có giá thấp nhất trong các mẫu khớp.</small>}
      {spec&&pick!==null&&pick!==displayFor(a,displays,prices)&&<small className="ad-note">Bạn đã chọn màn khác. Đối chiếu lại thông số khách yêu cầu.</small>}
     </label>}
     <div className="chips ad-tags">{Object.keys(tags).map(u=><button key={u} aria-pressed={a.uses.includes(u)} onClick={()=>toggleNeed(u)}>{a.uses.includes(u)&&<Check size={14}/>}{u}</button>)}</div>
     <details className="ad-apps"><summary>Game và phần mềm{a.apps.length?' · '+a.apps.map(pretty).join(', '):' · Chọn thêm'}</summary>
      <div className="chips">{available.map(t=><button key={t} aria-pressed={a.apps.includes(t)} onClick={()=>toggleApp(t)}>{a.apps.includes(t)&&<Check size={14}/>}{pretty(t)}</button>)}</div>
     </details>
    </>}
   </div>
   <div className="ad-right">
    <div className="ad-row"><h3><MessagesSquare size={18}/>Hỏi tiếp</h3><AddressSelect address={address} setAddress={setAddress}/></div>
    {question?<Reply key={question} value={question} label="câu hỏi" copy={copy}/>:
     <p className="ad-help">{hasData?'Đã đủ thông tin cơ bản để tra cấu hình.':'Dán tin hoặc nhập thêm câu trả lời của khách. Trang sẽ gợi ý hỏi những thông tin còn thiếu.'}</p>}
    {a.intent&&<button className="reset ad-shortcut" onClick={showLibrary}>{templates.find(t=>t.id===a.intent)?.name}<ArrowRight size={16}/></button>}
    {top&&<QuickMatch c={top} stale={isStale(top)}/>}
    {hasData&&<div className="ad-go">
     {a.other?<div className="ad-note">Có vẻ khách đang hỏi laptop hoặc linh kiện rời. Bộ lọc này chỉ có máy bàn. Bạn có thể dùng kho tin nhắn để tư vấn.</div>:<>
      {needsUse&&<small>Chưa có nhãn AI trong danh mục. Chọn thêm nhu cầu để tham khảo máy.</small>}
      {!a.budget&&<small>Nhập mức tối đa hoặc hỏi thêm ngân sách trước khi lọc.</small>}
      {monitor===null&&<small>Chưa có mẫu màn phù hợp với thông số này.</small>}
      {ready&&!count&&<small>Không có mẫu khớp tất cả lựa chọn. Có thể chỉnh bộ lọc để xem thêm.</small>}
      {top&&isStale(top)&&<small className="caution">Kiểm tra lại giá trên trang sản phẩm trước khi báo khách.</small>}
      <button className="primary" onClick={go} disabled={!ready}><ClipboardList size={17}/>{ready&&count?'Xem '+count+' cấu hình':'Áp dụng bộ lọc'}<ArrowRight size={16}/></button>
     </>}
    </div>}
   </div>
  </div>}
  {pane==='library'&&<div className="ad-library-body">
   <div className="ad-categories">
    <label className="ad-find"><Search size={17}/><input placeholder="Tìm tình huống…" aria-label="Tìm tình huống" value={lookup} onChange={e=>{search(e.target.value);setGroup('')}}/>{lookup&&<button aria-label="Xóa từ khóa" onClick={()=>search('')}><X size={15}/></button>}</label>
    <div className="ad-list">{groups.map(t=><button key={t.id} aria-pressed={active?.id===t.id} onClick={()=>setGroup(t.id)}>{t.name}<span>{t.messages.length}</span></button>)}</div>
   </div>
   <div className="ad-scripts">
    <div className="ad-row"><h3>{active?.name??'Chưa có mẫu phù hợp'}</h3><AddressSelect address={address} setAddress={setAddress}/></div>
    {!active&&<button className="reset" onClick={()=>search('')}>Xem mọi tình huống</button>}
    {active?.id==='contact'&&(a.noContact||a.contacted)&&<div className="ad-note">{a.contacted?'Khách đã gửi số điện thoại.':'Khách muốn trao đổi tại đây.'} Nên tiếp tục cuộc trò chuyện mà không xin lại số.</div>}
    {active?.messages.map((m,i)=><Reply key={m+address} value={phrase(m,address)} label={'mẫu '+(i+1)} copy={copy}/>)}
   </div>
  </div>}
  {!!a.more.length&&<div className="ad-caveat">Cần kiểm tra riêng <b>{a.more.join(', ')}</b>. Trang đã nhận ra tên nhưng chưa có dữ liệu xác minh để lọc theo các mục này.</div>}
 </div>
}


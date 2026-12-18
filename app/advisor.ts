import type {Address,Filter,Display} from './selector'
import type {PriceBook} from './price-reader'

export const fold=(v:string)=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
export type Purchase='unknown'|'tower'|'screen'|'bundle'
const unique=(values:string[])=>[...new Set(values)]
const appNames:Record<string,string>={
 'LoL':'lol|lien minh(?: huyen thoai)?|lmht|league of legends','Valorant':'valoran[t]?|valo|vlr',
 'FIFA Online 4':'fifa(?: online)? ?4?|fo ?4|fc ?(?:online|4)|fco|fc','CS2':'cs ?2|counter strike 2',
 'PUBG':'pubg(?: pc)?|pugb','GTA V':'gta ?(?:v|5)','Apex Legends':'apex(?: legends)?','Elden Ring':'elden ring',
 'Cyberpunk 2077':'cyberpunk(?: 2077)?','Warzone':'(?:cod )?warzone',
 'Word':'word|ms word','Excel':'excel|exel','PowerPoint':'power ?point|ppt',
 'Photoshop':'photo ?shop|pts|ps','Illustrator':'(?:adobe )?illustrator|adobe ai','Blender':'blender','AutoCAD':'auto ?cad|cad',
 'Lightroom':'light ?room|lr','3ds Max':'3ds ?max|3d max','Cinema 4D':'cinema 4d|c4d',
 'Premiere Pro':'premiere(?: pro)?|premier|pr','After Effects':'after effects?|ae'
}
// Customer keywords outside the verified product labels are notes, never product claims.
const notes:Record<string,Record<string,string>>={
 'Gaming':{'Genshin Impact':'genshin(?: impact)?','Wuthering Waves':'wuthering waves|wuwa','Roblox':'roblox','Minecraft':'minecraft','Delta Force':'delta ?force','Naraka':'naraka','AoE':'aoe|de che','GTA VI':'gta ?(?:6|vi)','CS:GO':'cs ?go|cs:go','Liên Quân':'lien quan','Call of Duty':'call of duty|cod','Dota 2':'dota ?2','Giả lập':'gia lap|ldplayer|mumu','Valorant Mobile':'valorant mobile'},
 'Dựng video':{'CapCut':'cap ?cut','DaVinci Resolve':'davinci(?: resolve)?|da vinci(?: resolve)?','OBS':'obs(?: studio)?','Final Cut Pro':'final cut(?: pro)?'},
 'Đồ họa':{'Revit':'revit','SketchUp':'sketch ?up','V-Ray':'v-?ray','Corona':'corona','Lumion':'lumion','Enscape':'enscape','Unreal Engine':'unreal(?: engine)?|ue5','CorelDRAW':'corel(?:draw)?','Canva':'canva'},
 'Văn phòng':{'MISA':'misa','Zoom':'zoom','OneDrive':'one ?drive','Teams':'teams'}
}
const needPatterns:Record<string,RegExp>={
 'Gaming':/\b(game|gaming|choi game|choi gam|chien game|aaa|3a|esport|stream game)\b/,
 'Văn phòng':/\b(van phong|vp|office|ke toan|hoc tap|hoc online|soan thao|tin hoc)\b/,
 'Đồ họa':/\b(do hoa|thiet ke|kien truc|render|ve ky thuat|chinh (sua )?anh|lam anh|dung hinh|3d)\b/,
 'Dựng video':/\b(edit(?:ing)?(?! anh)|video|dung (phim|clip)|cat ghep|lam phim|lam clip|livestream)\b/
}
function amount(t:string) {
 const raw=t.replace(/(\d)\s*tr(?:ieu)?\s*ruoi\b/g,'$1,5tr').replace(/(\d{1,3})\s*tr(?:ieu)?(\d{1,3})(?!\d|\s*(?:gb|hz|inch|in\b|k\b|tr))/g,'$1,$2tr')
 const num='\\d{1,3}(?:[.,]\\d{1,2})?'
 const unit='(?:trieu|tr|cu|chai|m)'
 const range=new RegExp('\\b('+num+')\\s*'+unit+'?\\s*(?:[-~–—]|den|toi|->)\\s*('+num+')\\s*'+unit+'\\b')
 const r=raw.match(range)
 const mil=(v:string)=>Math.round(Number(v.replace(',','.'))*1e6)
 if(r)return {budget:Math.max(mil(r[1]),mil(r[2])),info:'Lọc theo mức cao nhất trong khoảng khách đưa ra.'}
 const matches=[...raw.matchAll(/\b(?:(\d{1,3}(?:[.,]\d{1,3})?)\s*(?:trieu|tr|cu|chai|m)\b|(\d{1,3}(?:[., ]\d{3}){2}|\d{7,9})\s*(?:vnd|d|₫)?\b)/g)]
 const values=matches.filter(m=>!/\b(tra truoc|coc|gop|tien man|gia man|bu them|tra moi thang|so dt|sdt|zalo)\s*[:=]?\s*$/.test(raw.slice(0,m.index))&&!/^\s*(?:\/\s*thang|moi thang)/.test(raw.slice((m.index??0)+m[0].length)))
 if(!values.length)return {budget:0,info:''}
 const m=values[0]
 if(values.length>1)return {budget:0,info:'Có nhiều mức giá. Chọn lại tổng ngân sách để lọc.'}
 if(/\b(tren|toi thieu|it nhat|hon|tu)\s*$/.test(raw.slice(0,m.index))||/^\s*(?:tro len|do len|\+)/.test(raw.slice((m.index??0)+m[0].length)))return {budget:0,info:'Khách mới cho biết mức tối thiểu.'}
 const budget=m[1]?mil(m[1]):Number(m[2].replace(/\D/g,''))
 return {budget,info:''}
}
function parseBuy(t:string):Purchase {
 if(/\b(chi (?:can |lay |mua )?(?:cay|case|thung)|(?:cay|case) only|(?:anh|chi|khachnu|minh|em|a|e|toi) co man|chua kem man|bo phan man|co san man hinh roi)\b/.test(t))return 'tower'
 if(/\b(bo co san man|bo kem san man|bo co man san|man kem san|co san man di kem)\b/.test(t))return 'bundle'
 if(/\b(full bo|ca bo|tron bo|nguyen bo) man\b/.test(t))return 'screen'

 if(/\b(da co|co san|co roi|dang co|co) (?:san )?man(?: hinh)?(?: roi| san)\b|\b(da co|san|co san|dang co|tru|bo) (?:san )?man\b|\b(khong|ko|kh|k|khong can|ko can|k can|chua tinh|chua gom|chua bao gom) (?:lay |mua |can |kem |tinh |gom |bao gom )?man\b|\bman (?:em |anh |chi |minh )?(?:da )?co (?:san|roi)\b/.test(t))return 'tower'
 if(/\b(?:kem|ca|luon|tinh|them|lay|gom|co|can|mua|va|voi|vs|chua co|bao gom|bao|cong|lan|them ca) (?:ca |luon |them |1 )?man\b|\b(?:cay|pc|case) (?:kem |va |vs |voi )?man\b|\bman(?: hinh)? (?:va |voi |vs |kem )?(?:pc|cay|case)\b|\b(?:full (?:bo|combo)|tron bo|nguyen bo|ca bo|cay man)\b|\+\s*man\b|\bman(?: hinh)?\s*\+|\bman(?: hinh)?\s*\d{2}\s*(?:inch|in|hz|["″])/.test(t))return 'screen'
 if(/\b(?:moi|chi|rieng|nguyen|mot|1|lay|lam|mua) (?:cai |phan |chiec )?(?:cay|case|thung)\b|\b(cay|case) (?:thoi|truoc|le|rieng)\b/.test(t))return 'tower'
 return 'unknown'
}
export function analyse(raw:string,tags:Record<string,string[]>){
 const clean=raw.slice(0,4000).toLowerCase().replace(/https?:\/\/\S+/g,' ').replace(/\s+/g,' ').trim()
 const t=fold(clean)
 const pos=t.replace(/\b(?:khong|ko|k|chua|khong can)\s+(?:choi|dung|su dung|lam)\s+(?:game\s+)?(?:do hoa|van phong|dung video|[a-z0-9]+)/g,' ')
 const detect=(pattern:string)=>new RegExp('\\b(?:'+pattern+')\\b').test(pos)
 const apps=Object.entries(appNames).filter(([,pattern])=>detect(pattern)).map(([name])=>name)
 if(/\bai\b/.test(pos)&&/\b(ps|pts|photoshop|thiet ke|do hoa|lightroom)\b/.test(pos)&&!/\b(ai local|train|model|chatbot|gen ai|video ai|ai agent)\b/.test(pos))apps.push('Illustrator')
 const more:string[]=[],uses:string[]=[]
 for(const [need,rx] of Object.entries(needPatterns)){
  const also=Object.entries(notes[need]).filter(([,pattern])=>detect(pattern)).map(([name])=>name)
  more.push(...also)
  if(rx.test(pos)||also.length||tags[need].some(a=>apps.includes(a)))uses.push(need)
 }
 const localAI=/\b(?:ai local|al local|local ai|train (?:ai|model)|llm|ai agent|chay ai)\b/.test(pos)
 if(localAI)more.push('AI / mô hình')
 const {budget,info}=amount(t)
 const size=t.match(/\b(?:man(?: hinh)?(?: may tinh)?(?: tam| loai| co)?\s*)?(2[1247]|23[.,]8|21[.,]5|32)\s*(?:inch|in\b|["″]|ich\b)/)?.[1]??t.match(/\bman(?: hinh)?\s*(22|24|27|32)\b/)?.[1]
 const screenText=t.replace(/\b(?:video|clip|phim|edit|render|dung|quay|xuat) (?:o )?(?:4k|2k|full hd|1080p|1440p|fhd)\b/g,' ')
 const resolution=/\b4k\b/.test(screenText)?'4K':/\b(2k|qhd|1440p)\b/.test(screenText)?'QHD':/\b(fhd|full hd|1080p)\b/.test(screenText)?'FHD':''
 const hz=Number(t.match(/\b(\d{2,3})\s*hz\b/)?.[1]||0)
 const parsed=parseBuy(fold(clean.replace(/\bchị(?=\s)/gu,'khachnu')))
 const buy:Purchase=parsed==='unknown'&&size&&/\bman\b/.test(t)?'screen':parsed
 const noContact=/\b(khong|ko|k|ngai|tu choi|chua muon) (?:tien |muon )?(?:(?:cho|gui|de lai|dung|cung cap|nhan|nghe) (?:so|sdt|zalo|dien thoai|goi|lien he)|ket ban|goi)\b|\b(nhan (?:tren |qua )?(?:day|fb|facebook|page)|zalo.*(?:khoa|chan)|dung goi|khong goi|khong co zalo|chi chat)\b/.test(t)
 const contacted=/\b0(?:[ .-]?\d){9}\b/.test(t)
 const priceConcern=/\b(gia (?:hoi )?cao|dat qua|mac qua|cao qua|vuot ngan sach|shop khac|ben khac|re hon)\b/.test(t)
 const intent=noContact?'chat':/\b(tra gop|tra truoc|duyet ho so|no xau)\b/.test(t)?'install':/\b(nang cap|thay card|doi ram|nang ram|lap them)\b/.test(t)?'upgrade':/\b(hang cu|may cu|pc cu|like new|da qua su dung)\b/.test(t)?'used':/\b(ghe (?:shop|cua hang)|qua (?:shop|cua hang)|dia chi|chi nhanh|co so nao)\b/.test(t)?'visit':priceConcern?'price':/\b(can nhac|tham khao (?:them|da|sau)|suy nghi|quyet dinh sau)\b/.test(t)?'consider':''
 const work=/\b(cong viec|lam viec|di lam)\b/.test(t)
 const other=/\b(laptop|may tinh xach tay|chi mua (?:card|vga|man|ram)|chi lay man|mua le|co pc roi|da co pc)\b/.test(t)
 return {budget,info,buy,uses,apps:unique(apps),more,localAI,noContact,contacted,intent,other,work,
  size:size?Math.round(Number(size.replace(',','.'))):0,resolution,hz,
  specific:/\b(4k|2k|1080p|1440p|fhd|full hd|2d|3d|file nang|file nhe|co ban|nang cao|nhieu tab|du an lon)\b/.test(t),
  hasGame:tags.Gaming.some(a=>apps.includes(a))||Object.keys(notes.Gaming).some(a=>more.includes(a)),
  hasApp:apps.some(a=>!tags.Gaming.includes(a))||more.some(a=>!(a in notes.Gaming)),
  address:/^(?:da |shop oi |cho )?chi (?:can|muon|dang|co|tim|dinh|lay|mua|choi|dung|hoi)\b/.test(t)?'chị':/^(?:da |shop oi |cho )?anh (?:can|muon|dang|co|tim|dinh|lay|mua|choi|dung|hoi)\b/.test(t)?'anh':''
 }
}
export type Analysis=ReturnType<typeof analyse>
export function displayFor(a:Analysis,displays:Display[],prices:PriceBook){
 if(a.buy==='bundle')return -1
 if(a.buy!=='screen')return 0
 const list=displays.filter(d=>(!a.size||Math.round(parseFloat(d.spec.replace(',','.')))===a.size)&&(!a.hz||d.spec.includes('· '+a.hz+' Hz'))&&(!a.resolution||d.spec.includes(a.resolution)))
 return list.sort((a,b)=>(prices[a.id]?.price??a.price)-(prices[b.id]?.price??b.price))[0]?.id??null
}
export function advisorFilter(a:Analysis,monitor:number):Filter{
 return {use:a.uses[0]||'',extraUses:a.uses.slice(1),apps:a.apps,budget:a.budget,monitor,query:'',sort:'near'}
}
export function followUp(a:Analysis,address:Address){
 const p=address, intro='Dạ '+p+' '
 const budget=a.budget>0
 const unknown=a.buy==='unknown'
 if(a.intent==='chat'&&!a.uses.length&&!budget)return 'Dạ được ạ, em gửi luôn qua đây cho '+p+' nhé.'
 if(a.other)return intro+'gửi em mã máy hoặc ảnh mẫu đang xem nhé, em kiểm tra đúng mẫu cho '+p+' ạ.'
 if(a.intent==='visit')return intro+'ở khu vực nào để em tìm cửa hàng gần nhất ạ?'
 if(a.intent==='upgrade')return intro+'gửi em ảnh cấu hình máy đang dùng nhé, em xem giúp phần nào nâng được ạ.'
 if(a.intent==='price')return intro+'đang so với bộ nào ạ? '+cap(p)+' gửi em xem qua, em đối chiếu từng món cho dễ nhé.'
 if(a.intent==='consider')return intro+'còn phân vân về giá hay có linh kiện nào muốn đổi ạ?'
 if(a.intent==='install'&&!a.uses.length&&!a.apps.length)return intro+'đã chọn được mẫu máy nào chưa ạ?'
 if(!a.uses.length&&!a.localAI){
  if(a.work)return intro+'thường dùng phần mềm nào cho công việc'+(budget?'':' và dự tính chi khoảng bao nhiêu')+' ạ?'
  return intro+'mua máy chủ yếu để làm gì'+(budget?'':' và dự tính chi khoảng bao nhiêu')+' ạ?'
 }
 if(a.uses.includes('Gaming')&&!a.hasGame){
  return intro+'hay chơi game gì ạ?'+(unknown?' Mình lấy riêng cây hay kèm cả màn hình ạ?':!budget?' Tầm bao nhiêu thì vừa với mình ạ?':'')
 }
 if(a.uses.some(u=>u!=='Gaming')&&!a.hasApp){
  return intro+'hay dùng những phần mềm nào'+(!budget?' và dự tính chi khoảng bao nhiêu':'')+' ạ?'
 }
 if(!budget){
  if(a.info)return intro+'muốn em chọn trong khoảng tối đa bao nhiêu'+(a.buy==='tower'?' cho riêng cây':unknown?'':' cho cả bộ')+' ạ?'
  return intro+'dự tính chi khoảng bao nhiêu'+(a.buy==='tower'?' cho riêng cây':unknown?'':' cho cả cây và màn')+' ạ?'+(unknown?' Mình có sẵn màn hình chưa ạ?':'')
 }
 if(unknown)return intro+'lấy riêng cây hay tính cả màn hình trong tầm này ạ?'
 if(a.localAI)return intro+'định chạy mô hình nào và dung lượng bao nhiêu ạ?'
 if(a.uses.includes('Dựng video')&&!a.specific)return intro+'thường dựng video Full HD hay 4K ạ?'
 if(a.uses.includes('Đồ họa')&&!a.specific)return intro+'thường làm file nhẹ hay dự án nhiều chi tiết ạ?'
 if(a.buy==='screen'&&!a.size)return intro+'thích màn bao nhiêu inch ạ?'
 if(a.buy==='tower'&&a.hasGame&&!a.specific)return intro+'đang dùng màn Full HD, 2K hay 4K ạ?'
 return ''
}
function cap(s:string){return s[0].toUpperCase()+s.slice(1)}


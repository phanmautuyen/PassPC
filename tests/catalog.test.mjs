import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {select,initial,machines,displays,items,priceChoice,optionOf,toggleComparison,stamp,parseInput,summary,adviceLinks,img,purposes,tags} from '../app/selector.ts'
import {categoryPrices,singlePrice} from '../app/price-reader.ts'
test('Only HLC paths, verified prices, dates, specs, tags and local photos',()=>{
 assert.equal(new Set(items.map(x=>x.path)).size,items.length)
 assert.equal(new Set(items.map(x=>x.id)).size,items.length)
 for(const p of items){
  assert.match(p.path,/^\/[a-z0-9._-]+$/i)
  assert.ok(p.sku&&p.price>0&&Number.isSafeInteger(p.price)&&p.time)
  assert.match(stamp(p.time),/16\/12\/2026/)
 }
 for(const m of machines){
  assert.ok(m.uses.length&&m.tags.length&&m.ram&&m.ssd&&m.gpu&&m.cpu&&m.board&&m.enclosure, m.sku)
  assert.ok(existsSync('public'+img(m)))
  assert.ok(m.tags.every(t=>Object.values(tags).flat().includes(t)))
 }
})
test('Each need, app, game and strict combinations match',()=>{
 for(const use of purposes){
  for(const app of tags[use]){
   const pool=[0,-1].flatMap(monitor=>select({...initial,budget:100000000,use,monitor,apps:[app]}).matched)
   assert.ok(pool.length>0,app)
   assert.ok(pool.every(c=>c.machine.tags.includes(app)&&c.machine.uses.includes(use)))
  }
 }
 const {matched}=select({...initial,budget:15000000,apps:['LoL','Valorant'],monitor:86})
 assert.ok(matched.length>0)
 for(const c of matched)assert.ok(['LoL','Valorant'].every(v=>c.machine.tags.includes(v)))
})
test('Precise price boundary for every PC, prebuilt set and monitor',()=>{
 for(const m of machines){
  for(const monitor of m.display?[-1]:[0,...displays.map(s=>s.id)]){
   const budget=m.price+(displays.find(s=>s.id===monitor)?.price||0)
   const f={...initial,use:'',budget,monitor}
   const found=select(f).matched.find(c=>c.machine.id===m.id)
   assert.equal(found.remaining,0)
   assert.equal(found.total,budget)
   assert.ok(!select({...f,budget:budget-1}).matched.some(c=>c.machine.id===m.id))
  }
 }
 assert.throws(()=>priceChoice({id:11,monitor:86},25000000,{}))
 assert.equal(select({...initial,budget:4000000}).matched.length,0)
})
test('Budget strings, sorting, search and recalculation',()=>{
 assert.equal(parseInput('14.648.000 ₫'),14648000)
 assert.equal(parseInput('15,5tr'),15500000)
 assert.equal(select({...initial,query:'HL144.506'}).matched[0].machine.id,35)
 assert.ok(select({...initial,query:'rtx 5060'}).matched.every(c=>c.machine.gpu.includes('5060')))
 for(const sort of ['near','low','ram']){
  const a=select({...initial,sort}).matched
  assert.ok(a.every((c,i)=>!i||(sort==='near'?c.total<=a[i-1].total:sort==='low'?c.total>=a[i-1].total:c.machine.ram<=a[i-1].machine.ram)))
 }
 const changed=priceChoice({id:31,monitor:86},15000000,{31:{price:14500000,time:Date.now()}})
 assert.equal(changed.remaining,-740000)
 assert.ok(!select({...initial,monitor:86,budget:15000000},{31:{price:14500000,time:Date.now()}}).matched.some(c=>c.machine.id===31))
})
test('Keep separate monitor choices, limit to three, remove, copy exactly two links',()=>{
 const a=priceChoice({id:31,monitor:86},15000000,{})
 let chosen=toggleComparison([],optionOf(a))
 chosen=toggleComparison(chosen,{id:31,monitor:0})
 chosen=toggleComparison(chosen,{id:50,monitor:86})
 assert.equal(chosen.length,3)
 assert.equal(toggleComparison(chosen,{id:43,monitor:0}),chosen)
 assert.deepEqual(toggleComparison(chosen,optionOf(a)),chosen.slice(1))
 assert.equal(summary(a).match(/https:\/\/hoanglongcomputer.vn\//g).length,2)
 assert.ok(summary(a).includes('14.648.000'))
 assert.ok(!/FPS|còn hàng/i.test(summary(a)))
})
test('Ignore missing price, markdown and incorrect name, SKU, currency or conflicting prices',()=>{
 const row={id:9,path:'/item',sku:'VP',name:'PC VP'}
 const html='<div class="p-item-2021"><a href="/item" class="p-img-2021"><p class="product-sku-mb"> Mã SP: VP</p><h3 class="p-name">PC VP</h3><div class="p-price-container"><b> 10.100.000đ </b><del>11.200.000đ</del></div>'
 assert.equal(categoryPrices(html,[row],5)[9].price,10100000)
 for(const bad of ['VP</p>','PC VP','/item','10.100.000đ'])assert.deepEqual(categoryPrices(html.replace(bad,'Liên hệ'),[row],5),{})
 const page='"sku": "VP","priceCurrency": "VND","price": "9900000"<h1 class="product-name bk-product-name">PC VP</h1><b class="pd-price bk-product-price">9.900.000 đ</b>'
 assert.equal(singlePrice(page,row,10)[9].price,9900000)
 for(const bad of ['9900000','PC VP','VND','9.900.000'])assert.deepEqual(singlePrice(page.replace(bad,'X'),row,10),{})
})
test('Tin nhắn theo cách xưng hô và game đã chọn, không gán nhầm khi so sánh',()=>{
 const a=priceChoice({id:31,monitor:86},15000000,{})
 const msg=summary(a,{address:'chị',apps:['LoL','Valorant']})
 assert.match(msg,/^Dạ chị chơi Liên Minh với Valorant/)
 for(const word of ['13.408.000đ','Glowy G22VF','1.240.000đ','14.648.000đ'])assert.ok(msg.includes(word))
 const office=priceChoice({id:9,monitor:0},15000000,{})
 assert.doesNotMatch(summary(office,{apps:['Valorant']}),/Valorant|card Không/)
 assert.match(summary(office,{address:'mình',apps:['Excel']}),/^Dạ mình dùng Excel/)
 assert.match(summary(office,{stale:true}),/giá em xem trên web ngày 16\/12\/2026/)
})
test('Mỗi tin giữ đúng giá, cấu hình và đường dẫn, không chèn mã nội bộ hay lời cam kết',()=>{
 for(const m of machines){
  for(const monitor of m.display?[0]:[0,...displays.map(s=>s.id)]){
   const c=priceChoice({id:m.id,monitor},25000000,{})
   const msg=summary(c)
   assert.ok(msg.includes(c.total.toLocaleString('vi-VN')+'đ'))
   assert.ok(msg.includes('RAM '+m.ram+'GB'))
   assert.ok(msg.includes('https://hoanglongcomputer.vn'+m.path))
   if(c.screen)assert.ok(msg.includes('https://hoanglongcomputer.vn'+c.screen.path))
   if(m.display){
    assert.ok(msg.includes(m.display.split(' · ')[0]))
    assert.ok(!msg.includes('riêng cây'))
   }
   assert.ok(!msg.split('https://')[0].includes(m.sku))
   assert.doesNotMatch(msg,/\||FPS|còn hàng|đảm bảo|chơi mượt|undefined|giờ Việt Nam/i)
  }
 }
})
test('Tổng ngân sách không đổi khi thêm, đổi và bỏ màn, kể cả lúc cập nhật giá',()=>{
 const budget=15000000
 const base=Object.freeze({...initial,budget})
 const scenarios=[
  [0,{},15000000],[86,{},13760000],[93,{},12811000],[120,{},9610000],
  [93,{93:{price:2350000,time:Date.now()}},12650000],[0,{},15000000],
 ]
 for(const [monitor,prices,cap] of scenarios){
  const input=Object.freeze({...base,monitor})
  const {plan,matched}=select(input,prices)
  assert.equal(plan.total,budget)
  assert.equal(plan.available,cap)
  assert.equal(plan.screen?.price??0,budget-cap)
  assert.ok(matched.length)
  for(const choice of matched){
   assert.ok(choice.machine.price<=cap)
   assert.equal(choice.total,choice.machine.price+budget-cap)
   assert.equal(choice.remaining,cap-choice.machine.price)
   assert.ok(choice.remaining>=0)
  }
 }
})
test('Bộ kèm sẵn màn tính một lần, tiền màn vượt hạn mức không tạo cấu hình',()=>{
 const built=select({...initial,use:'Văn phòng',budget:11599000,monitor:-1})
 assert.equal(built.plan.total,11599000)
 assert.equal(built.plan.available,null)
 assert.equal(built.plan.screen,null)
 assert.ok(built.matched.some(c=>c.machine.id===11&&c.remaining===0))
 const below=select({...initial,monitor:120,budget:4000000})
 assert.equal(below.plan.total,4000000)
 assert.equal(below.plan.available,0)
 assert.equal(below.matched.length,0)
})
test('Link cây và màn tách dòng, đúng cả khi đổi màn hay chọn bộ bán sẵn',()=>{
 const root='https://hoanglongcomputer.vn'
 const bundled={
  11:'/man-hinh-aiwa-aw-mf2228-y-21-5-inch-full-hd-va-100hz-5ms',
  13:'/man-hinh-aiwa-aw-mf2228-y-21-5-inch-full-hd-va-100hz-5ms',
  68:'/man-duan-dt-ip2469s-23-8-inch-ips-full-hd-144hz'
 }
 for(const m of machines){
  if(m.display)assert.ok(bundled[m.id])
  for(const screen of m.display?[null]:[null,...displays]){
   const c=priceChoice({id:m.id,monitor:screen?.id??0},25000000,{})
   const path=screen?.path??bundled[m.id]
   const links=adviceLinks(c)
   const first=m.display?'Cây PC trong bộ kèm màn':'Cây PC'
   assert.equal(links,first+'\n'+root+m.path+(path?'\n\nMàn hình\n'+root+path:''))
   for(const stale of [false,true]){
    const msg=summary(c,{stale,address:'chị'})
    assert.ok(msg.endsWith('\n\n'+links))
    assert.equal(msg.match(/https?:\/\//g).length,path?2:1)
   }
   if(m.display)assert.equal(c.total,m.price)
  }
 }
})

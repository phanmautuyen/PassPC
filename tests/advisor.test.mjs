import test from 'node:test'
import assert from 'node:assert/strict'
import {tags,displays,select,summary} from '../app/selector.ts'
import {analyse,displayFor,advisorFilter,followUp} from '../app/advisor.ts'
import {templates,phrase} from '../app/replies.ts'
const read=t=>analyse(t,tags)
test('Đọc tiền viết tắt, ngưỡng trên, giá trọn bộ và tránh lấy số điện thoại, linh kiện hay tiền trả trước',()=>{
 for(const [raw,n] of [['tầm 12tr',12],['10 đến 15 triệu',15],['10tr-12tr',12],['10–12tr',12],['20 củ',20],['12tr5',12.5],['15,5 triệu',15.5],['15tr 24 inch',15],['15.500.000đ',15.5],['20000000',20],['sđt 0912345678 ram 16GB',0],['trả trước 3tr',0],['trên 30tr',0],['PC 10tr, cả màn 12tr',0],['12tr riêng cây, cọc 2tr',12],['15tr5 kèm màn',15.5]])assert.equal(read(raw).budget,n*1e6,raw)
})
test('Nhận diện đúng luôn cả yêu cầu đã có màn và phủ định',()=>{
 for(const t of ['không màn','ko cần màn','trừ màn','mỗi cây','chỉ case','đã có sẵn màn','có màn rồi','chỉ cần cây','mình có màn','chưa kèm màn'])assert.equal(read(t).buy,'tower',t)
 for(const t of ['Màn vs PC','cả cây và màn','cả màn','kèm màn 24','chưa có màn','lấy full bộ màn 24','cây + màn','tính luôn màn'])assert.equal(read(t).buy,'screen',t)
 assert.equal(read('anh chơi game 15 triệu').buy,'unknown')
 assert.equal(read('mua bộ có sẵn màn').buy,'bundle')
 assert.deepEqual(read('không chơi game chỉ làm văn phòng Excel').uses,['Văn phòng'])
})
test('Lọc từ tin khách, chọn đúng màn, giữ ngân sách, kèm đúng 2 link',()=>{
 const a=read('Anh có 15tr cả màn 24 inch, chơi Liên Minh với Valorant.')
 assert.deepEqual(a.apps,['LoL','Valorant'])
 const screen=displayFor(a,displays,{})
 assert.equal(screen,93)
 assert.equal(displayFor(a,displays,{99:{price:1890000,time:123}}),99)
 const f=advisorFilter(a,screen)
 const results=select(f).matched
 assert.ok(results.length>0)
 for(const c of results){
  assert.equal(c.screen.id,93)
  assert.ok(c.total<=15000000)
  assert.ok(f.apps.every(t=>c.machine.tags.includes(t)))
  assert.equal(summary(c).match(/https:\/\//g).length,2)
 }
 assert.equal(displayFor(read('kèm màn 27 inch 4k'),displays,{}),120)
 assert.equal(displayFor(read('kèm màn 32 inch 165hz'),displays,{}),null)
 assert.equal(displayFor(read('kèm màn 24 inch 200hz'),displays,{}),99)
})
test('Nhu cầu kết hợp, phần mềm thiếu dữ liệu chỉ là ghi chú',()=>{
 const a=read('Anh có 20tr cả màn, chơi PUBG, Valorant, thỉnh thoảng edit CapCut')
 assert.deepEqual(a.uses,['Gaming','Dựng video'])
 assert.deepEqual(a.more,['CapCut'])
 assert.ok(!a.apps.includes('CapCut'))
 const f=advisorFilter({...a,budget:40000000},86)
 const results=select(f).matched
 assert.ok(results.length>0)
 assert.ok(results.every(c=>a.uses.every(u=>c.machine.uses.includes(u))&&a.apps.every(t=>c.machine.tags.includes(t))))
 assert.deepEqual(read('dùng AI với PS và Lightroom 20tr').apps.sort(),['Illustrator','Lightroom','Photoshop'])
 assert.equal(read('trên 30tr chạy AI local').apps.length,0)
 assert.ok(read('Liên Minh, FO4').apps.includes('FIFA Online 4'))
 assert.ok(read('dùng PR với AE').apps.includes('Premiere Pro'))
 assert.ok(read('chạy Revit, SketchUp và Lumion').more.length===3)
})
test('Hỏi thông tin chưa có, đúng cách xưng hô và tránh hỏi lại liên hệ',()=>{
 const get=s=>followUp(read(s),'chị')
 const q=get('chơi game 15 triệu')
 assert.match(q,/chị hay chơi game gì/)
 assert.match(q,/màn hình/)
 assert.doesNotMatch(q,/bao nhiêu|ngân sách/)
 assert.doesNotMatch(get('Chị muốn 15tr có màn, chơi LoL'),/chơi game gì|bao nhiêu tiền|kèm cả màn/)
 assert.equal(get('15tr có màn 24 inch chơi LoL'),'')
 assert.equal(get('30tr riêng cây dựng video 4K dùng Premiere Pro'),'')
 assert.match(get('muốn mua cho công việc'),/phần mềm/)
 assert.equal(read('Mình không muốn cho số, nhắn qua đây nhé').intent,'chat')
 assert.equal(read('Zalo của em khóa kết bạn, nhắn qua FB').intent,'chat')
 assert.ok(read('số mình 0912345678').contacted)
 assert.equal(read('thay card').intent,'upgrade')
 assert.equal(read('mua trả góp thế nào').intent,'install')
 assert.equal(read('chị cần bộ PC').address,'chị')
})
test('33 mẫu ở 11 nhóm, ba cách xưng hô và không chèn cam kết',()=>{
 assert.equal(templates.length,11)
 for(const t of templates){
  assert.equal(new Set(t.messages).size,3)
  for(const m of t.messages)for(const p of ['anh','chị','mình']){
   const text=phrase(m,p)
   assert.ok(text.toLowerCase().includes(p))
   assert.doesNotMatch(text,/[{}]|cam kết|chắc chắn|bao đậu|còn hàng|fps|đảm bảo/i)
   if(t.id==='chat')assert.doesNotMatch(text,/số|zalo|điện thoại/i)
  }
 }
})
test('Phân biệt xưng hô, mô tả công việc với thông số màn và nhận diện bộ kèm sẵn',()=>{
 assert.equal(read('Chị cần cây kèm màn 24 inch').buy,'screen')
 assert.equal(read('Chỉ cần cây, có màn rồi').buy,'tower')
 assert.equal(read('Dựng video 4K kèm màn 24 inch').resolution,'')
 assert.equal(read('Màn kèm sẵn').buy,'bundle')
 assert.equal(read('chơi game, ko dùng Office').intent,'')
 assert.equal(read('xem https://hoanglongcomputer.vn/pc-van-phong-10tr').budget,0)
})

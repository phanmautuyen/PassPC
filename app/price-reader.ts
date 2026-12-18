// Chỉ chấp nhận giá bán (không dùng giá gạch ngang, giá cấu hình khác hay tiền giảm giá).
export type RecordKey = {id:number, path:string, sku:string, name:string}
export type Price = {price:number,time:number}
export type PriceBook = Record<number,Price>
const plain=(v:string)=>v.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').normalize('NFC').trim()
function parseAmount(value:string){
 const val=plain(value)
 if(!/^\d{1,3}(\.\d{3})+\s*[đ₫]$/i.test(val)) return 0
 return Number(val.replace(/\D/g,''))
}
export function categoryPrices(html:string,products:RecordKey[],time:number):PriceBook{
 const book:PriceBook={}
 for(const item of html.split(/<div\s+class="p-item-2021"[^>]*>/i).slice(1)){
  const path=item.match(/href="(\/[^"]+)"\s+class="p-img-2021"/i)?.[1]
  const row=products.find(p=>p.path===path)
  if(!row) continue
  const sku=plain(item.match(/class="product-sku-mb"[^>]*>[^:]+:([^<]+)</i)?.[1]||'')
  const name=plain(item.match(/<h3 class="p-name[^"]*">([^<]+)</i)?.[1]||'')
  const amount=parseAmount(item.match(/<div class="p-price-container">\s*<b[^>]*>([^<]+)</i)?.[1]||'')
  if(sku===row.sku && name===plain(row.name) && amount>0) book[row.id]={price:amount,time}
 }
 return book
}
export function singlePrice(html:string,product:RecordKey,time:number):PriceBook{
 const sku=html.match(/"sku":\s*"([^"]+)"/)?.[1]
 const name=plain(html.match(/<h1 class="product-name bk-product-name">([^<]+)</)?.[1]||'')
 const price=parseAmount(html.match(/bk-product-price">([^<]+)</)?.[1]||'')
 const schema=Number(html.match(/"priceCurrency":\s*"VND",\s*"price":\s*"(\d+)"/)?.[1])
 if(!price || schema!==price || sku!==product.sku || name!==plain(product.name))return {}
 return {[product.id]:{price,time}}
}

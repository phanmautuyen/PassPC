import type {Address} from './selector'
type Template={id:string,name:string,keywords:string,messages:string[]}
export const templates:Template[]=[
 {id:'contact',name:'Xin SĐT / Zalo',keywords:'liên hệ số điện thoại kinh doanh kỹ thuật',messages:[
  'Dạ {x} cho em xin số Zalo để em gửi cấu hình và giá từng món nhé.',
  '{X} cho em xin số điện thoại nhé, em nhờ bạn kinh doanh báo giá cho {x} ạ.',
  'Dạ em nhờ bên kỹ thuật xem giúp cấu hình này. {X} cho em xin số Zalo nhé.'
 ]},
 {id:'price',name:'Khách chê giá cao',keywords:'so sánh shop khác bên khác đắt rẻ vượt ngân sách',messages:[
  'Dạ {x} đang muốn gói gọn trong tầm bao nhiêu để em chọn lại cho vừa ạ?',
  '{X} gửi em cấu hình bên kia được không ạ? Em xem hai bộ chênh nhau ở món nào nhé.',
  'Dạ trong bộ này có món nào {x} muốn giữ nguyên không ạ? Em thử đổi các món còn lại để giảm chi phí nhé.'
 ]},
 {id:'consider',name:'Cần suy nghĩ thêm',keywords:'tham khảo cân nhắc phân vân chốt lăn tăn',messages:[
  'Dạ {x} cứ xem thêm nhé. Có chỗ nào chưa rõ thì nhắn em ạ.',
  '{X} còn lăn tăn về giá hay muốn đổi linh kiện nào trong bộ này ạ?',
  'Dạ {x} có muốn em gửi thêm một bộ giá mềm hơn để dễ so sánh không ạ?'
 ]},
 {id:'like',name:'Khách chỉ thả like',keywords:'tim cảm xúc thích phản hồi',messages:[
  '{X} thấy bộ em vừa gửi thế nào ạ?',
  'Dạ tầm giá này đã vừa với dự tính của {x} chưa ạ?',
  '{X} muốn giữ cấu hình này hay đổi thêm món nào để em xem lại ạ?'
 ]},
 {id:'install',name:'Hỏi trả góp',keywords:'trả trước hồ sơ duyệt nợ xấu thẻ tín dụng',messages:[
  'Dạ {x} tính trả trước khoảng bao nhiêu và góp trong mấy tháng ạ?',
  '{X} đang xem mẫu nào ạ? Em kiểm tra giúp các phương án trả góp cho mẫu đó nhé.',
  'Dạ em chưa thể xác nhận trước kết quả duyệt hồ sơ. {X} muốn em kiểm tra phần thủ tục hay số tiền trả mỗi tháng ạ?'
 ]},
 {id:'upgrade',name:'Nâng cấp linh kiện',keywords:'thay vga card đổi ram ssd nâng máy',messages:[
  'Dạ {x} gửi em ảnh cấu hình máy đang dùng nhé, em xem giúp mình nâng được những gì ạ.',
  '{X} muốn thay riêng món nào hay cần em xem lại cả bộ ạ?',
  'Dạ {x} cho em xin mã main và ảnh tem nguồn để em kiểm tra trước khi chọn card nhé.'
 ]},
 {id:'used',name:'Hỏi hàng cũ',keywords:'máy cũ like new thu mua hàng lướt',messages:[
  'Dạ {x} đang tìm máy cũ tầm bao nhiêu ạ? Em xem có bộ mới nào gần mức đó để {x} tham khảo nhé.',
  '{X} muốn tìm cả bộ hay chỉ cần linh kiện rời ạ? Em kiểm tra giúp nhé.',
  'Dạ {x} định dùng máy vào việc gì ạ? Em thử tìm phương án tiết kiệm nhất cho mình nhé.'
 ]},
 {id:'visit',name:'Ghé cửa hàng',keywords:'địa chỉ cơ sở chi nhánh qua shop showroom',messages:[
  'Dạ {x} ở khu vực nào để em tìm cửa hàng gần nhất ạ?',
  '{X} định ghé cơ sở nào và tầm mấy giờ ạ?',
  'Dạ {x} gửi em mã sản phẩm muốn xem nhé, em kiểm tra với cửa hàng trước khi mình qua ạ.'
 ]},
 {id:'chat',name:'Khách muốn nhắn tại đây',keywords:'từ chối không cho số sđt khóa zalo facebook không gọi chỉ chat',messages:[
  'Dạ được ạ, em gửi luôn ở đây cho {x} nhé.',
  'Vâng ạ, {x} cứ nhắn em qua đây là được ạ.',
  'Dạ mình trao đổi ngay trên này nhé. {X} cần xem thêm phần nào để em gửi ạ?'
 ]},
 {id:'follow',name:'Đã xem, chưa trả lời',keywords:'seen chăm sóc hỏi lại im lặng',messages:[
  '{X} ơi, bộ em gửi hôm trước có điểm nào {x} muốn chỉnh lại không ạ?',
  'Dạ {x} còn cần em xem thêm mẫu nào cùng tầm giá không ạ?',
  '{X} ơi, mình còn đang tìm máy không ạ? Nếu cần em kiểm tra lại giá hôm nay nhé.'
 ]},
 {id:'discover',name:'Hỏi nhu cầu ban đầu',keywords:'chưa gửi cấu hình hỏi game phần mềm màn ngân sách',messages:[
  'Dạ {x} mua máy chủ yếu để làm việc hay chơi game ạ?',
  '{X} hay chơi game gì và dùng phần mềm nào để em chọn máy cho sát ạ?',
  'Dạ {x} tính lấy riêng cây hay cả màn hình, tầm bao nhiêu thì vừa ạ?'
 ]}
]
export function phrase(text:string,address:Address) {
 return text.replaceAll('{x}',address).replaceAll('{X}',address[0].toUpperCase()+address.slice(1))
}


import type {Metadata} from 'next'
import './fonts.css'
import './globals.css'
export const metadata:Metadata={
 title:'Chọn cấu hình PC | Hoàng Long Computer',
 description:'Tra cấu hình và đối chiếu giá PC theo nhu cầu, ngân sách và màn hình.',
 robots:{index:false,follow:false},
 icons:{icon:'/favicon.svg'}
}
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="vi"><body>{children}</body></html>
}

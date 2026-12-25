import './globals.css'; import {Shell} from '@/lib/app';
export const metadata={title:'ColdRoom Pro',appleWebApp:{capable:true,title:'ColdRoom Pro'}};
export const viewport={width:'device-width',initialScale:1,viewportFit:'cover' as const,themeColor:'#0f2444'};
export default function Layout({children}:{children:React.ReactNode}){return<html lang="fr" dir="ltr" suppressHydrationWarning><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Source+Sans+3:wght@400;600;700&display=swap"/></head><body><Shell>{children}</Shell></body></html>}

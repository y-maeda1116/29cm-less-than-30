import type { Metadata } from 'next'
import { IBM_Plex_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

/**
 * Zen Kaku Gothic New（400/700/900）。サイトで使う文字だけに絞ったサブセットを同梱している。
 * next/font/google は日本語を数百のスライスに分けて配るため、初期表示で大量のリクエストが走る。
 * 文字を追加したら、Google Fonts CSS API の `text=` に使用文字を渡して取り直すこと。
 */
const zenKaku = localFont({
  src: [
    { path: '../fonts/zen-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/zen-700.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/zen-900.woff2', weight: '900', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-zen-kaku',
})

const plexMono = IBM_Plex_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-plex-mono',
})

export const metadata: Metadata = {
  title: {
    default: '29cm - Less than 30｜30cmを、超えない。',
    template: '%s | 29cm - Less than 30',
  },
  description:
    'すべての商品の最長辺は29.9cm以下。粗大ごみ手続き不要、処分費用 ¥0 の架空ECサイト（ポートフォリオ作品）。',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={`${zenKaku.variable} ${plexMono.variable}`}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}

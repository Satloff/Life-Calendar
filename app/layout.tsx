import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Life Calendar | Daily iPhone wallpapers',
  description:
    'Explore lock screens that follow your year. Pick a design, make it yours, and update it each morning with Apple Shortcuts.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

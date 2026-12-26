import '../src/style.css'
import '../src/content.css'
export const metadata = {
  title: 'Deep Dive Australia — Explore the Depths',
  description:
    'Explore the reef, compare dive experiences and plan a sample adventure in Australia.',
  icons: { icon: '/wave.svg' },
}
export default function RootLayout({ children }) {
  return (
    <html lang="en-AU">
      <body>{children}</body>
    </html>
  )
}

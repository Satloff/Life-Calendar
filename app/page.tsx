import { designs } from '@/lib/designs'
import { Studio } from './studio'
import './page.css'

export const revalidate = 3600

export default function Home() {
  return <Studio designs={designs} initialDate={new Date().toISOString().slice(0, 10)} />
}

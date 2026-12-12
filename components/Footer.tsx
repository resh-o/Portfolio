import { Arrow } from './Studio'

export default function Footer() {
  return <footer className="frame footer"><span>© {new Date().getFullYear()} Reshaan Govender</span><a className="text-link" href="#top">Back to top <Arrow direction="up" /></a></footer>
}

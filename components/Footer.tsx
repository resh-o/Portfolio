import { Arrow } from './Studio'

export default function Footer() {
  return <footer className="footer"><div className="frame"><span>© {new Date().getFullYear()} Reshaan Govender</span><a className="text-link" href="#top">Back to top <Arrow direction="up" /></a></div></footer>
}

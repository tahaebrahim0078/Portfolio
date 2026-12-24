import { scrollToSection, useCut } from "../fx/cutContext";

export default function Footer() {
  const cut = useCut();
  const toTop = (e) => {
    e.preventDefault();
    cut(() => scrollToSection("fighter"));
  };

  return (
    <footer className="footer">
      <div className="wrap footer__in">
        <p className="footer__continue">
          Continue?{" "}
          <a href="#fighter" onClick={toTop}>
            Back to round 1 ↑
          </a>
        </p>
        <p>
          © {new Date().getFullYear()} Created and developed by Taha Ebrahim. <a href="/">Cinematic version</a>
        </p>
      </div>
    </footer>
  );
}

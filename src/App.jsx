import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import portfolio from "./data/portfolio.js";

// Keep dark mode locked on load since light theme toggle is skipped.
document.documentElement.dataset.theme = "dark";

export default function App() {
  return (
    <>
      {/* Fixed navigation bar sits outside <main> so it stays above page sections. */}
      <Navbar />
      <main>
        <Hero />
        {/* Empty anchor sections filled one by one in upcoming steps. */}
        <section id="about" aria-label={portfolio.nav[1]?.label ?? "About"} />
        <section
          id="experience"
          aria-label={portfolio.nav[2]?.label ?? "Experience"}
        />
        <section
          id="projects"
          aria-label={portfolio.nav[3]?.label ?? "Projects"}
        />
        <section
          id="contact"
          aria-label={portfolio.nav[4]?.label ?? "Contact"}
        />
      </main>
    </>
  );
}

import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Experience from "./components/Experience.jsx";
import Projects from "./components/Projects.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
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
        <section id="about" aria-label={portfolio.nav[1]?.label ?? "About"}>
          <About />
        </section>
        <section
          id="experience"
          aria-label={portfolio.nav[2]?.label ?? "Experience"}
        >
          <Experience />
        </section>
        <section
          id="projects"
          aria-label={portfolio.nav[3]?.label ?? "Projects"}
        >
          <Projects />
        </section>
        <section
          id="contact"
          aria-label={portfolio.nav[4]?.label ?? "Contact"}
        >
          <Contact />
        </section>
      </main>
      <Footer />
    </>
  );
}

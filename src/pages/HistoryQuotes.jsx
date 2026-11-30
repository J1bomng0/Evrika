import { useEffect, useRef, useState } from "react";
import "./HistoryQuotes.css";

/*
  Put your images in /public/images/ (or change the paths below).
  A missing image never breaks the page – the slide shows a dark placeholder.
*/
const EYES = Array.from({ length: 7 }, (_, i) => `/images/eyes-${i + 1}.jpg`);

// `lines` can hold plain strings or { text, strong } segments (Roosevelt slide)
const QUOTES = [
  {
    id: "hugo",
    variant: "hugo",
    portrait: "/images/hugo.jpg",
    title: "რა არის ისტორია?",
    lines: [
      "წარსულის ექო, რომელიც",
      "მომავალში ისმის,",
      "და მომავლის ანარეკლი,",
      "რომელიც წარსულს",
      "უბრუნდება.",
    ],
    author: "ვიქტორ ჰიუგო",
  },
  {
    id: "cicero",
    variant: "cicero",
    portrait: "/images/cicero.jpg",
    lines: ["არ იცოდე, რა მოხდა შენს", "დაბადებამდე, ნიშნავს,", "მუდამ ბავშვად დარჩე."],
    author: "ციცერონი",
  },
  {
    id: "shakespeare",
    variant: "shakespeare",
    portrait: "/images/shakespeare.jpg",
    lines: ["რაც წარსულია,", "მომავლის", "წინაპირობაა."],
    author: "უილიამ შექსპირი",
  },
  {
    id: "bacon",
    variant: "bacon",
    portrait: "/images/bacon.jpg",
    lines: ["ისტორიები ადამიანს ბრძენს ხდის."],
    author: "ფრენსის ბეკონი",
  },
  {
    id: "roosevelt",
    variant: "roosevelt",
    portrait: "/images/roosevelt.jpg",
    lines: [
      { text: "რაც უფრო კარგად", strong: true },
      { text: "იცნობ წარსულს,", strong: true },
      "მით უფრო მზად ხარ",
      "მომავლისთვის.",
    ],
    author: "თეოდორ რუზველტი",
  },
];

/* ---------- small building blocks ---------- */

function Portrait({ src }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="portrait" aria-hidden="true">
      {!failed && <img src={src} alt="" onError={() => setFailed(true)} />}
    </div>
  );
}

function EyeCell({ src, index }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="eyes__cell" style={{ "--i": index }}>
      {!failed && <img src={src} alt="" onError={() => setFailed(true)} />}
    </div>
  );
}

function EyesStrip() {
  return (
    <header className="eyes" data-slide data-label="შესავალი">
      <div className="eyes__row">
        {EYES.map((src, i) => (
          <EyeCell key={src} src={src} index={i} />
        ))}
      </div>
      <span className="eyes__cue" aria-hidden="true" />
    </header>
  );
}

function QuoteSlide({ quote }) {
  const { variant, portrait, title, lines, author } = quote;
  const portraitFirst = variant === "bacon" || variant === "roosevelt";

  // staggered reveal timing (ms)
  const titleDelay = 150;
  const bodyStart = title ? 450 : 250;
  const step = 130;
  const authorDelay = bodyStart + lines.length * step + 150;

  const text = (
    <blockquote className="quote__text">
      {title && (
        <p className="quote__title">
          <span className="mask">
            <span className="mask__in" style={{ "--d": `${titleDelay}ms` }}>
              {title}
            </span>
          </span>
        </p>
      )}
      <p className="quote__body">
        {lines.map((line, i) => {
          const strong = typeof line === "object" && line.strong;
          const content = typeof line === "object" ? line.text : line;
          return (
            <span key={i} className={`mask quote__line${strong ? " is-strong" : ""}`}>
              <span className="mask__in" style={{ "--d": `${bodyStart + i * step}ms` }}>
                {content}
              </span>
            </span>
          );
        })}
      </p>
      <cite className="quote__author" style={{ "--d": `${authorDelay}ms` }}>
        {author}
      </cite>
    </blockquote>
  );

  return (
    <section className={`quote quote--${variant}`} data-slide data-label={author}>
      {portraitFirst && <Portrait src={portrait} />}
      {text}
      {variant === "cicero" && <span className="quote__rule" aria-hidden="true" />}
      {!portraitFirst && <Portrait src={portrait} />}
    </section>
  );
}

/* ---------- page ---------- */

export default function HistoryQuotes() {
  const rootRef = useRef(null);
  const barRef = useRef(null);
  const [active, setActive] = useState(0);
  const [labels, setLabels] = useState([]);

  useEffect(() => {
    const slides = Array.from(rootRef.current.querySelectorAll("[data-slide]"));
    setLabels(slides.map((s) => s.dataset.label));

    // reveal each slide once, when ~35% is visible
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            reveal.unobserve(e.target);
          }
        }),
      { threshold: 0.35 }
    );

    // track which slide is mostly on screen for the side navigation
    const track = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(slides.indexOf(e.target));
        }),
      { threshold: 0.55 }
    );

    slides.forEach((s) => {
      reveal.observe(s);
      track.observe(s);
    });

    // thin reading-progress line
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    document.documentElement.classList.add("has-quote-page");

    return () => {
      document.documentElement.classList.remove("has-quote-page");
      reveal.disconnect();
      track.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const goTo = (i) => {
    const slides = rootRef.current.querySelectorAll("[data-slide]");
    slides[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="page" ref={rootRef}>
      <div className="progress" aria-hidden="true">
        <span ref={barRef} />
      </div>

      <nav className="dots" aria-label="სლაიდები">
        {labels.map((label, i) => (
          <button
            key={i}
            type="button"
            className={i === active ? "is-active" : ""}
            aria-label={label}
            aria-current={i === active}
            onClick={() => goTo(i)}
          />
        ))}
      </nav>

      <EyesStrip />
      {QUOTES.map((q) => (
        <QuoteSlide key={q.id} quote={q} />
      ))}
    </main>
  );
}
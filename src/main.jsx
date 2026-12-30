import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import cases from "./cases";
import { portrait } from "./portrait";
import { score } from "./score";
import "./style.css";

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const key = "crime-scene-v1";
const blank = { step: 0, guesses: [], draft: "" };
const solved = (c, p) => p?.guesses.includes(c.password);
const done = (c, p) => solved(c, p) || p?.guesses.length === 5;
const label = (i) => "Case " + String(i + 1).padStart(2, "0");
const title = "Password Crime Scene";
function Glass() {
  return (
    <svg
      width="42"
      height="46"
      viewBox="0 0 44 46"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    >
      <circle cx="18" cy="18" r="14" />
      <path d="M28 29L41 42M11 18q0-7 7-7" />
    </svg>
  );
}
function Photo({ i, status }) {
  return (
    <figure
      style={{
        "--angle": [-6, 3, -3, 5, -5, 4, -5, 5, -4, 4][i] + "deg",
        "--delay": -i * 0.71 + "s",
      }}
    >
      <div aria-hidden dangerouslySetInnerHTML={{ __html: portrait(i) }} />
      <figcaption>{cases[i].name}</figcaption>
      {status && <span className="stamp">{status}</span>}
    </figure>
  );
}
function Board({ progress, open }) {
  const board = useRef();
  const [points, setPoints] = useState("");
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      const coords = Array.from(
        board.current.querySelectorAll("figure"),
        (f) => [f.offsetLeft + f.offsetWidth / 2, f.offsetTop + 4],
      );
      const path =
        innerWidth > 740
          ? [5, 0, 2, 6, 1, 8, 4, 9, 3, 7, 5, 1, 3]
          : [0, 1, 2, 3, 0, 2, 5, 4, 3, 7, 6, 5, 9, 8, 7];
      setPoints(path.map((n) => coords[n]).join(" "));
    });
    observer.observe(board.current);
    return () => observer.disconnect();
  }, []);
  return (
    <main>
      <section ref={board} className="board">
        <svg id="thread" aria-hidden>
          <polyline
            fill="none"
            stroke="#ab1611"
            strokeWidth="4"
            points={points}
          />
        </svg>
        {cases.map((c, i) => (
          <button
            key={i}
            className="pin"
            onClick={(e) =>
              open(i, e.currentTarget.firstChild.getBoundingClientRect())
            }
          >
            <Photo
              i={i}
              status={
                done(c, progress[i])
                  ? solved(c, progress[i])
                    ? "Solved"
                    : "Unsolved"
                  : progress[i]
                    ? "Open"
                    : ""
              }
            />
          </button>
        ))}
      </section>
    </main>
  );
}
const evidence = ["Student ID", "Social post", "Desk note", "Chat"];
function Clue({ c, n }) {
  return (
    <>
      <h2>{evidence[n]}</h2>
      {
        [
          <div className="post">
            <strong>{c.college} College</strong>
            <p>{c.name}</p>Course · {c.course}
          </div>,
          <div className="post">
            <strong>@{c.name.replace(" ", "").toLowerCase()}</strong>
            <p>{c.post}</p>
          </div>,
          <div className="post note">{c.note}</div>,
          <div className="post">
            <strong>Roommate</strong>
            <p>{c.chat}</p>
            <strong>{c.name}</strong>
            <p>{c.reply}</p>
          </div>,
        ][n]
      }
    </>
  );
}
function File({ c, close }) {
  const dialog = useRef();
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    if (!reduce())
      gsap.from(node, {
        [innerWidth <= 740 ? "yPercent" : "xPercent"]: 100,
        duration: 0.32,
      });
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      aria-label="Case file"
      onClick={(e) => {
        if (e.target === dialog.currentTarget) close();
      }}
    >
      <div className="file">
        <div className="bar">
          <b>Case file · {c.name}</b>
          <button onClick={close} aria-label="Close">
            ×
          </button>
        </div>
        {evidence.map((_, n) => (
          <Clue c={c} n={n} key={n} />
        ))}
      </div>
    </dialog>
  );
}
const rows = ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const meanings = { exact: "Right place", near: "Wrong place", miss: "Absent" };
function Crack({ c, p, save }) {
  const [file, setFile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const grid = useRef();
  const animation = useRef();
  const { draft, guesses } = p;
  const size = c.password.length;
  const colors = {};
  const priority = ["miss", "near", "exact"];
  const marks = guesses.map((g) => score(c.password, g));
  marks.forEach((row, r) =>
    row.forEach((state, j) => {
      const letter = guesses[r][j];
      if (priority.indexOf(state) > priority.indexOf(colors[letter]))
        colors[letter] = state;
    }),
  );
  useEffect(
    () => () => {
      animation.current?.kill();
    },
    [],
  );
  function input(k) {
    if (file || busy) return;
    const row = grid.current.children[guesses.length];
    setError("");
    if (k === "Enter") {
      if (draft.length !== size) {
        setError("Enter " + size + " characters");
        if (!reduce())
          gsap.fromTo(
            row,
            { x: -5 },
            {
              x: 5,
              duration: 0.055,
              yoyo: true,
              repeat: 5,
              onComplete: () => gsap.set(row, { x: 0 }),
            },
          );
        return;
      }
      const commit = () => {
        save({ draft: "", guesses: [...guesses, draft] });
        setBusy(false);
      };
      if (reduce()) return commit();
      setBusy(true);
      const result = score(c.password, draft);
      const timeline = gsap.timeline({ onComplete: commit });
      animation.current = timeline;
      Array.from(row.children).forEach((tile, i) => {
        timeline
          .to(tile, { rotationX: 90, duration: 0.13 }, i * 0.11)
          .call(() => tile.classList.add(result[i]), [], i * 0.11 + 0.13)
          .to(tile, { rotationX: 0, duration: 0.14 }, i * 0.11 + 0.13);
      });
    } else if (k === "Backspace") save({ draft: draft.slice(0, -1) });
    else if (/^[a-z0-9]$/i.test(k) && draft.length < size) {
      if (!reduce())
        gsap.fromTo(
          row.children[draft.length],
          { scale: 1.15 },
          { scale: 1, duration: 0.19 },
        );
      save({ draft: draft + k.toUpperCase() });
    }
  }
  useEffect(() => {
    const handle = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || file) return;
      if (e.key === "Enter" && e.target.matches("button:focus-visible")) return;
      if (
        e.key === "Enter" ||
        e.key === "Backspace" ||
        /^[a-z0-9]$/i.test(e.key)
      ) {
        e.preventDefault();
        if (!e.repeat || e.key === "Backspace") input(e.key);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  });
  const button = (k) => (
    <button
      key={k}
      className={colors[k] || ""}
      aria-label={k}
      onClick={(e) => {
        e.currentTarget.blur();
        input(k);
      }}
    >
      {k === "Backspace" ? "⌫" : k}
    </button>
  );
  return (
    <div className="game">
      <div className="bar">
        <b>{c.name}</b>
        <button
          onClick={(e) => {
            e.currentTarget.blur();
            setFile(true);
          }}
        >
          Case file
        </button>
      </div>
      <div className="legend">
        {Object.entries(meanings).map(([s, m]) => (
          <span key={s}>
            <i className={s} />
            {m}
          </span>
        ))}
      </div>
      <div ref={grid} className="grid">
        {Array.from({ length: 5 }, (_, r) => (
          <div key={r} className={r === guesses.length ? "current" : ""}>
            {Array.from({ length: size }, (_, j) => {
              const letter = (guesses[r] ??
                (r === guesses.length ? draft : ""))[j];
              const state = marks[r]?.[j];
              return (
                <span
                  key={j}
                  aria-label={state ? letter + " " + meanings[state] : letter}
                  className={state || ""}
                >
                  {letter}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div role="status">
        {error ||
          "Guess " +
            (guesses.length + 1) +
            " of 5 · " +
            size +
            " letters or digits"}
      </div>
      <div className="keys">
        {rows.map((line, i) => (
          <div key={line}>
            {i === 3 && button("Enter")}
            {line.split("").map(button)}
            {i === 3 && button("Backspace")}
          </div>
        ))}
      </div>
      {file && <File c={c} close={() => setFile(false)} />}
    </div>
  );
}
function App() {
  const [progress, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  });
  const [i, select] = useState(-2);
  const [warning, warn] = useState(false);
  const origin = useRef(null);
  const c = cases[i],
    p = progress[i] || blank;
  const back = () => select(-1);
  function save(change) {
    const next = { ...progress, [i]: { ...p, ...change } };
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn(true);
    }
  }
  const verdict = c && done(c, p);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    if (reduce()) return;
    const ctx = gsap.context(() => {
      if (i === -2)
        gsap.from(".intro h1,.intro p,.intro button", {
          y: 20,
          opacity: 0,
          stagger: 0.13,
          duration: 0.6,
        });
      else if (i === -1)
        gsap.from(".pin", {
          scale: 0.9,
          opacity: 0,
          stagger: 0.035,
          duration: 0.28,
        });
      else if (origin.current && document.querySelector("aside")) {
        const photo = document.querySelector("aside");
        const rect = photo.getBoundingClientRect(),
          from = origin.current;
        gsap.from(photo, {
          x: from.x - rect.x,
          y: from.y - rect.y,
          scale: from.width / rect.width,
          transformOrigin: "top left",
          duration: 0.5,
          ease: "power3.out",
        });
        gsap.from(".paper", { opacity: 0, x: 35, duration: 0.4 });
      } else
        gsap.from(p.step === 4 && !verdict ? ".game" : ".paper", {
          opacity: 0,
          y: 12,
          duration: 0.3,
        });
      if (verdict)
        gsap.from(".paper .stamp", {
          scale: 2,
          opacity: 0,
          duration: 0.28,
          delay: 0.25,
        });
    });
    origin.current = null;
    return () => ctx.revert();
  }, [i, p.step, verdict]);
  if (i === -2)
    return (
      <article className="intro">
        <div className="folder">
          <div className="stack">
            {[2, 1, 0].map((n) => cases[n] && <Photo key={n} i={n} />)}
          </div>
          <div>
            <h1>
              Password
              <br />
              Crime Scene
            </h1>
            <p>
              Ten students. Four clues each.
              <br />
              Five guesses to crack each case.
            </p>
            <button onClick={back}>
              <Glass /> Start investigating
            </button>
          </div>
        </div>
      </article>
    );
  return (
    <>
      <header>
        <h1>
          <Glass />
          {title}
        </h1>
        {c ? (
          <button className="back" onClick={back}>
            ← Case board
          </button>
        ) : (
          <b>
            {cases.filter((v, j) => solved(v, progress[j])).length} /{" "}
            {cases.length} solved
          </b>
        )}
      </header>
      {warning && (
        <div role="alert">
          Browser storage unavailable. Progress will last until reload.
        </div>
      )}
      {!c ? (
        <Board
          progress={progress}
          open={(n, rect) => {
            origin.current = rect;
            select(n);
          }}
        />
      ) : (
        <article key={i}>
          {p.step === 4 && !verdict ? (
            <Crack c={c} p={p} save={save} />
          ) : (
            <div className="folder" data-label={label(i)}>
              <aside>
                <Photo i={i} />
              </aside>
              <div className="paper">
                {verdict ? (
                  <>
                    <span className="stamp">
                      {solved(c, p) ? "Solved" : "Unsolved"}
                    </span>
                    <h2>{c.password}</h2>
                    <p>{c.why}</p>
                    <strong>Safety tip</strong>
                    <p>{c.tip}</p>
                    <div className="bar">
                      {!solved(c, p) && (
                        <button className="plain" onClick={() => save(blank)}>
                          Retry
                        </button>
                      )}
                      <button onClick={back}>Case board</button>
                    </div>
                  </>
                ) : (
                  <>
                    <Clue c={c} n={p.step} />
                    <div className="bar">
                      {p.step > 0 && (
                        <button
                          className="plain"
                          aria-label="Previous clue"
                          onClick={() => save({ step: p.step - 1 })}
                        >
                          ←
                        </button>
                      )}
                      <b>{p.step + 1} of 4</b>
                      <button onClick={() => save({ step: p.step + 1 })}>
                        {p.step === 3 ? "Crack password" : "Next clue"} →
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </article>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

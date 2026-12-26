import { useRef, useState } from "react";
import { useForm, ValidationError } from "@formspree/react";
import { fighter, filmCopy, FORMSPREE_ID, moves } from "../content";

// The words that sit beside the picture at each stop of the film. Each line
// carries --d, its place in the queue, so the panel arrives line by line.
const up = (d) => ({ className: "up", style: { "--d": d } });

export function Start({ toWork, toContact, sound, toggleSound }) {
  const copy = filmCopy.start;
  return (
    <section className="pane pane--side" aria-label="Introduction" data-scroll>
      <p {...up(0)} className="up eyebrow-f">
        {copy.eyebrow}
      </p>
      <h1 {...up(1)} className="up name" data-focus tabIndex={-1}>
        {fighter.first}
        <br />
        <span>{fighter.last}</span>
      </h1>
      <p {...up(2)} className="up lead-f">
        {copy.lead}
      </p>
      <div {...up(3)} className="up row-f">
        <button type="button" className="fbtn" onClick={toWork}>
          {copy.work}
        </button>
        <button type="button" className="fbtn fbtn--ghost" onClick={toContact}>
          {copy.contact}
        </button>
      </div>
      <button {...up(4)} type="button" className="up soundcue" aria-pressed={sound} onClick={toggleSound}>
        <i aria-hidden="true" />
        {sound ? "Sound is on" : "Turn the sound on"}
      </button>
    </section>
  );
}

export function Blade() {
  const copy = filmCopy.blade;
  return (
    <section className="pane pane--side" aria-label="Skills" data-scroll>
      <p {...up(0)} className="up eyebrow-f">
        {copy.eyebrow}
      </p>
      <h2 {...up(1)} className="up title-f" data-focus tabIndex={-1}>
        {copy.title[0]}
        <br />
        <span>{copy.title[1]}</span>
      </h2>
      <p {...up(2)} className="up lead-f">
        {copy.lead}
      </p>
      <div className="skills">
        {moves.map((group, i) => (
          <div key={group.group} {...up(3 + i)} className="up skills__row">
            <h3>{group.note}</h3>
            <ul>
              {group.items.map((item) => (
                <li key={item.name}>{item.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

const MIN_STROKE = 90;

// The task wall. The visitor draws the cut; a plain scroll works too.
export function Backlog({ onCut }) {
  const copy = filmCopy.backlog;
  const [finger] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const zone = useRef(null);
  const start = useRef(null);
  const [trail, setTrail] = useState(null);

  const point = (e) => ({ x: e.clientX, y: e.clientY });

  const onDown = (e) => {
    if (e.button > 0) return;
    start.current = point(e);
    zone.current.setPointerCapture?.(e.pointerId);
    setTrail([start.current, start.current]);
  };
  const onMove = (e) => {
    if (start.current) setTrail([start.current, point(e)]);
  };
  const onUp = (e) => {
    const a = start.current;
    start.current = null;
    setTrail(null);
    if (!a) return;
    const b = point(e);
    if (Math.hypot(b.x - a.x, b.y - a.y) >= MIN_STROKE) onCut([a, b]);
  };
  const onCancel = () => {
    start.current = null;
    setTrail(null);
  };

  return (
    <section className="pane pane--backlog" aria-label="The backlog">
      <div
        ref={zone}
        className={`cutzone ${trail ? "is-drawing" : ""}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        aria-hidden="true"
      >
        <span className="cutzone__hint">{finger ? copy.hintTouch : copy.hint}</span>
      </div>
      {trail && (
        <svg className="trail" aria-hidden="true">
          <line x1={trail[0].x} y1={trail[0].y} x2={trail[1].x} y2={trail[1].y} />
        </svg>
      )}
      <div className="pane__caption">
        <p {...up(0)} className="up eyebrow-f">
          {copy.eyebrow}
        </p>
        <h2 {...up(1)} className="up title-f title-f--sm" data-focus tabIndex={-1}>
          {copy.title[0]}
          <br />
          <span>{copy.title[1]}</span>
        </h2>
        <div {...up(2)} className="up row-f">
          <button type="button" className="fbtn" onClick={() => onCut(null)}>
            {copy.button}
          </button>
        </div>
      </div>
    </section>
  );
}

function ContactForm() {
  const [state, handleSubmit] = useForm(FORMSPREE_ID);

  if (state.succeeded) {
    return (
      <div className="fform fform--done" role="status">
        <strong>Message sent</strong>
        <p>It&apos;s on its way. I&apos;ll get back to you soon.</p>
      </div>
    );
  }

  return (
    <form className="fform" onSubmit={handleSubmit}>
      <label htmlFor="email">Your email</label>
      <input id="email" name="email" type="email" autoComplete="email" required />
      <ValidationError className="fform__error" prefix="Email" field="email" errors={state.errors} />
      <label htmlFor="message">Your message</label>
      <textarea id="message" name="message" rows={4} required />
      <ValidationError className="fform__error" prefix="Message" field="message" errors={state.errors} />
      <ValidationError className="fform__error" errors={state.errors} />
      <button className="fbtn" type="submit" disabled={state.submitting}>
        {state.submitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export function Contact() {
  const copy = filmCopy.contact;
  return (
    <section className="pane pane--side pane--contact" aria-label="Contact" data-scroll>
      <p {...up(0)} className="up eyebrow-f">
        {copy.eyebrow}
      </p>
      <h2 {...up(1)} className="up title-f" data-focus tabIndex={-1}>
        {copy.title[0]}
        <br />
        <span>{copy.title[1]}</span>
      </h2>
      <p {...up(2)} className="up lead-f">
        {copy.lead}
      </p>
      <div {...up(3)} className="up">
        <ContactForm />
      </div>
      <ul {...up(4)} className="up socials-f">
        {fighter.socials.map((social) => (
          <li key={social.label}>
            <a href={social.href} target="_blank" rel="noreferrer">
              {social.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Who you would be working with, and what he can take off your hands.
export function Services() {
  const copy = filmCopy.services;
  return (
    <section className="pane pane--side pane--wide" aria-label="Services" data-scroll>
      <p {...up(0)} className="up eyebrow-f">
        {copy.eyebrow}
      </p>
      <h2 {...up(1)} className="up title-f title-f--sm" data-focus tabIndex={-1}>
        {copy.title[0]}
        <br />
        <span>{copy.title[1]}</span>
      </h2>
      <p {...up(2)} className="up lead-f lead-f--wide">
        {copy.lead}
      </p>
      <ol className="svc">
        {copy.items.map((item, i) => (
          <li key={item.name} {...up(3 + i)} className="up">
            <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3>{item.name}</h3>
              <p>{item.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// How a project runs, from the first call to launch day.
export function Process({ toContact }) {
  const copy = filmCopy.process;
  return (
    <section className="pane pane--side pane--wide" aria-label="Process" data-scroll>
      <p {...up(0)} className="up eyebrow-f">
        {copy.eyebrow}
      </p>
      <h2 {...up(1)} className="up title-f title-f--sm" data-focus tabIndex={-1}>
        {copy.title[0]}
        <br />
        <span>{copy.title[1]}</span>
      </h2>
      <ol className="steps">
        {copy.steps.map((step, i) => (
          <li key={step.name} {...up(2 + i)} className="up">
            <span aria-hidden="true">{i + 1}</span>
            <h3>{step.name}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <p {...up(6)} className="up proof">
        <strong>{copy.proof.figure}</strong> {copy.proof.text}
      </p>
      <div {...up(7)} className="up row-f">
        <button type="button" className="fbtn" onClick={toContact}>
          {copy.cta}
        </button>
      </div>
    </section>
  );
}

import { useForm, ValidationError } from "@formspree/react";
import { fighter, FORMSPREE_ID } from "../../content";

// The live form. Kept apart from the scene so the frozen copy of the scene,
// shown for a moment during a cut, never mounts a second live form.
function ChallengeForm() {
  const [state, handleSubmit] = useForm(FORMSPREE_ID);

  if (state.succeeded) {
    return (
      <div className="form form--done" role="status">
        <strong>Challenge accepted</strong>
        <p>Your message is on its way. I&apos;ll get back to you soon.</p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label htmlFor="email">Your email</label>
      <input id="email" name="email" type="email" autoComplete="email" required />
      <ValidationError className="form__error" prefix="Email" field="email" errors={state.errors} />
      <label htmlFor="message">Your message</label>
      <textarea id="message" name="message" rows={4} required />
      <ValidationError className="form__error" prefix="Message" field="message" errors={state.errors} />
      <ValidationError className="form__error" errors={state.errors} />
      <button className="btn" type="submit" disabled={state.submitting}>
        <span>{state.submitting ? "Sending…" : "Send challenge"}</span>
      </button>
    </form>
  );
}

// Same look, no behaviour: what the two halves of a cut show.
function FrozenForm() {
  return (
    <div className="form">
      <label>Your email</label>
      <input type="email" readOnly tabIndex={-1} />
      <label>Your message</label>
      <textarea rows={4} readOnly tabIndex={-1} />
      <span className="btn">
        <span>Send challenge</span>
      </span>
    </div>
  );
}

export default function Final({ frozen }) {
  return (
    <section className="scene scene--right" aria-label="Contact">
      <div className="panel" data-scroll>
        <p className="eyebrow rise" style={{ "--d": 0 }}>
          Scene 05 <i>{"//"}</i> Your move
        </p>
        <h2 className="display display--sm rise" style={{ "--d": 1 }} data-focus tabIndex={-1}>
          The gate is <span>open</span>
        </h2>
        <p className="lead rise" style={{ "--d": 2 }}>
          Got a project, a role or an idea? Send it over. I read every message and answer the ones I can help with.
        </p>
        <div className="rise" style={{ "--d": 3 }}>{frozen ? <FrozenForm /> : <ChallengeForm />}</div>
        <ul className="socials rise" style={{ "--d": 4 }}>
          {fighter.socials.map((social) => (
            <li key={social.label}>
              <a href={social.href} target="_blank" rel="noreferrer">
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

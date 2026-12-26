import { useForm, ValidationError } from "@formspree/react";
import SectionTitle from "./SectionTitle";
import { fighter, FORMSPREE_ID } from "../content";

export default function Challenge() {
  const [state, handleSubmit] = useForm(FORMSPREE_ID);

  return (
    <section id="challenge" className="section challenge" tabIndex={-1}>
      <div className="wrap">
        <SectionTitle no="05" jp="挑">
          Challenge me
        </SectionTitle>
        <div className="challenge__grid">
          <div className="challenge__copy">
            <p className="challenge__alert">A new challenger approaches</p>
            <p className="challenge__lead">
              Got a project, a role or an idea? Send it over. I read every message and answer the ones I can help
              with.
            </p>
            <ul className="hero__socials">
              {fighter.socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noreferrer">
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {state.succeeded ? (
            <div className="challenge__done" role="status">
              <strong>Challenge accepted</strong>
              <p>Your message is on its way. I&apos;ll get back to you soon.</p>
            </div>
          ) : (
            <form className="challenge__form" onSubmit={handleSubmit}>
              <label htmlFor="email">Your email</label>
              <input id="email" name="email" type="email" autoComplete="email" required />
              <ValidationError className="challenge__error" prefix="Email" field="email" errors={state.errors} />

              <label htmlFor="message">Your message</label>
              <textarea id="message" name="message" rows={6} required />
              <ValidationError className="challenge__error" prefix="Message" field="message" errors={state.errors} />

              <ValidationError className="challenge__error" errors={state.errors} />
              <button className="btn" type="submit" disabled={state.submitting}>
                <span>{state.submitting ? "Sending…" : "Send challenge"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

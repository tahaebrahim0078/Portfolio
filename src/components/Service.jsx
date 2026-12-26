import SectionTitle from "./SectionTitle";
import { filmCopy } from "../content";

// What he does and how a project runs: the same words as the film's two
// service stops, for the plain page.
export default function Service() {
  const { services, process } = filmCopy;
  return (
    <section id="service" className="section service" tabIndex={-1}>
      <div className="wrap">
        <SectionTitle no="04" jp="務">
          {services.title.join(" ")}
        </SectionTitle>
        <p className="title__sub">{services.lead}</p>
        <ol className="service__list">
          {services.items.map((item) => (
            <li key={item.name}>
              <h3>{item.name}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>

        <h3 className="service__how">{process.title.join(" ")}</h3>
        <ol className="service__steps">
          {process.steps.map((step, i) => (
            <li key={step.name}>
              <span aria-hidden="true">{i + 1}</span>
              <h4>{step.name}</h4>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="service__proof">
          <strong>{process.proof.figure}</strong> {process.proof.text}
        </p>
      </div>
    </section>
  );
}

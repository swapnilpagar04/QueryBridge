import { useAwsaAnimations } from '../useAwsaAnimations';

export default function Instructions() {
  useAwsaAnimations();

  return (
    <main className="awsa-container awsa-section">
      <div className="awsa-title-row">
        <h1 className="awsa-h1">INSTRUCTIONS</h1>
        <p className="awsa-muted">
          First replace the text and images with your agency’s own and publish.
        </p>
      </div>

      <section className="awsa-section awsa-section-tight">
        <h2 className="awsa-h2">Number Animation – How to Modify</h2>
        <div className="awsa-prose">
          <p>
            This template includes an animated number counter system used only where number animations appear. The
            animation is powered by GSAP and ScrollTrigger and activates automatically when the numbers scroll into
            view.
          </p>

          <h3 className="awsa-h3">Step 1 – Select the Number Element</h3>
          <p>
            Select the element that contains the number you want to animate (text/heading containing only the numeric
            value).
          </p>

          <h3 className="awsa-h3">Step 2 – Apply the Required Class</h3>
          <p>
            Add this class to the element:
            <br />
            <code>.numberanimation</code>
          </p>

          <h3 className="awsa-h3">Step 3 – Change the Final Number</h3>
          <p>
            In React, set <code>data-to</code> on the element (and optionally <code>data-prefix</code>/<code>data-suffix</code>).
          </p>

          <div className="awsa-demo-row">
            <div className="awsa-demo-card">
              <div className="awsa-demo-title">Demo</div>
              <div className="awsa-demo-metric numberanimation" data-to="250" data-suffix="+">
                0
              </div>
              <div className="awsa-muted">Scroll-triggered count up</div>
            </div>
          </div>
        </div>
      </section>

      <section className="awsa-section awsa-section-tight">
        <h2 className="awsa-h2">Text Animation System – How to Modify</h2>
        <div className="awsa-prose">
          <p>
            This template includes a scroll-based text animation system built with GSAP and SplitType. Animations are
            controlled using custom attributes.
          </p>

          <p>
            Base attribute (required):
            <br />
            <code>text-split="true"</code>
          </p>

          <p>
            Choose one animation attribute per element:
            <br />
            <code>words-slide-up="true"</code>, <code>words-rotate-in="true"</code>, <code>words-slide-from-right="true"</code>,{' '}
            <code>scrub-each-word="true"</code>
            <br />
            <code>letters-slide-up="true"</code>, <code>letters-slide-down="true"</code>, <code>letters-fade-in="true"</code>,{' '}
            <code>letters-fade-in-random="true"</code>
          </p>

          <div className="awsa-demo-row">
            <div className="awsa-demo-card">
              <div className="awsa-demo-title">Demo</div>
              <h3 className="awsa-demo-head" text-split="true" words-slide-up="true">
                Example setup for a heading animated with sliding words
              </h3>
              <p className="awsa-muted">
                Only one animation attribute should be applied per text element. The <code>text-split</code> attribute
                must always be present.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="awsa-section awsa-section-tight">
        <h2 className="awsa-h2">Assets</h2>
        <div className="awsa-prose">
          <h3 className="awsa-h3">Images</h3>
          <p className="awsa-muted">
            Images and icons used in the template are typically sourced from free libraries like Unsplash / Pexels (per
            your screenshot). Swap them with your own assets as needed.
          </p>

          <h3 className="awsa-h3">Fonts</h3>
          <ul className="awsa-list">
            <li>Inter – Free Use Commercial</li>
            <li>Creato Display – Free Use Commercial</li>
            <li>Basement Grotesque – Free Use Commercial</li>
          </ul>
        </div>
      </section>
    </main>
  );
}


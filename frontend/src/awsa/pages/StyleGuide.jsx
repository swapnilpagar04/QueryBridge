import { useAwsaAnimations } from '../useAwsaAnimations';

export default function StyleGuide() {
  useAwsaAnimations();

  return (
    <main className="awsa-container awsa-section">
      <div className="awsa-title-row">
        <h1 className="awsa-h1">STYLE GUIDE</h1>
        <p className="awsa-muted">
          Welcome to the style guide; you’ll also find a tutorial on best practices for maintaining the template.
        </p>
      </div>

      <div className="awsa-card-grid awsa-card-grid-large">
        <div className="awsa-card awsa-card-black awsa-card-outline">
          <div className="awsa-card-label">Black</div>
        </div>
        <div className="awsa-card awsa-card-white awsa-card-outline">
          <div className="awsa-card-label">White</div>
        </div>
        <div className="awsa-card awsa-card-green awsa-card-outline">
          <div className="awsa-card-label">Green</div>
        </div>
        <div className="awsa-card awsa-card-grey awsa-card-outline">
          <div className="awsa-card-label">Grey</div>
        </div>
      </div>

      <section className="awsa-section awsa-section-tight">
        <h2 className="awsa-h2">Typography</h2>
        <div className="awsa-prose">
          <p>
            Fonts referenced by the template: <strong>Inter</strong>, <strong>Creato Display</strong>,{' '}
            <strong>Basement Grotesque</strong>.
          </p>
          <p className="awsa-muted">
            In this React version, Inter is loaded from Google Fonts. If you provide font files for Creato Display /
            Basement Grotesque, we can drop them into <code>src/assets/fonts</code> and match the Webflow typography 1:1.
          </p>
        </div>
      </section>
    </main>
  );
}


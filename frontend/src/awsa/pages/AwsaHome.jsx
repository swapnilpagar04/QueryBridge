import { Link } from 'react-router-dom';
import { useAwsaAnimations } from '../useAwsaAnimations';

export default function AwsaHome() {
  useAwsaAnimations();

  return (
    <main className="awsa-container awsa-section">
      <div className="awsa-hero">
        <div className="awsa-hero-left">
          <h1 className="awsa-h1" text-split="true" words-slide-up="true">
            AWSA TEMPLATE
          </h1>
          <p className="awsa-lead" text-split="true" words-fade-in="true">
            React recreation of the Webflow template. Style guide tokens, number counters,
            and text animations are powered by GSAP + ScrollTrigger + SplitType.
          </p>
          <div className="awsa-actions">
            <Link className="awsa-btn" to="/style-guide">
              Open Style Guide
            </Link>
            <Link className="awsa-btn awsa-btn-ghost" to="/instructions">
              Open Instructions
            </Link>
          </div>
        </div>

        <div className="awsa-hero-right">
          <div className="awsa-card-grid">
            <div className="awsa-card awsa-card-black">
              <div className="awsa-card-label">Black</div>
            </div>
            <div className="awsa-card awsa-card-white">
              <div className="awsa-card-label">White</div>
            </div>
            <div className="awsa-card awsa-card-green">
              <div className="awsa-card-label">Green</div>
            </div>
            <div className="awsa-card awsa-card-grey">
              <div className="awsa-card-label">Grey</div>
            </div>
          </div>
          <div className="awsa-metrics">
            <div className="awsa-metric">
              <div className="awsa-metric-value numberanimation" data-to="120" data-suffix="+">
                0
              </div>
              <div className="awsa-metric-label">Projects</div>
            </div>
            <div className="awsa-metric">
              <div className="awsa-metric-value numberanimation" data-to="98" data-suffix="%">
                0
              </div>
              <div className="awsa-metric-label">Satisfaction</div>
            </div>
          </div>
        </div>
      </div>

      <section className="awsa-section awsa-section-tight">
        <h2 className="awsa-h2" text-split="true" letters-slide-up="true">
          Pages
        </h2>
        <div className="awsa-links">
          <Link to="/style-guide" className="awsa-link-row">
            <span>Style Guide</span>
            <span className="awsa-link-meta">Colors + tokens</span>
          </Link>
          <Link to="/instructions" className="awsa-link-row">
            <span>Instructions</span>
            <span className="awsa-link-meta">Animation usage</span>
          </Link>
        </div>
      </section>
    </main>
  );
}


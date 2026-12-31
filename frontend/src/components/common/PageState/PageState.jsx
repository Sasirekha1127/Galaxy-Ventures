import ThemeButton from '../ThemeButton/ThemeButton';
import './PageState.css';

export function PageSkeleton() {
  return (
    <section className="gv-page-skeleton" aria-busy="true" aria-label="Loading page content">
      <div className="gv-skel-container">
        <div className="gv-skel-hero" />
        <div className="gv-skel-bar" />
        <div className="gv-skel-bar gv-skel-bar--sm" />
        <div className="gv-skel-grid">
          <div className="gv-skel-card" />
          <div className="gv-skel-card" />
          <div className="gv-skel-card" />
        </div>
      </div>
    </section>
  );
}

export function PageErrorState({ message, onRetry }) {
  return (
    <section className="gv-page-error" role="alert">
      <div className="gv-page-error__box">
        <h3>Unable to Load Page Content</h3>
        <p>{message || 'Please check that the backend API server is running and try again.'}</p>
        {onRetry && <ThemeButton onClick={onRetry}>Retry</ThemeButton>}
      </div>
    </section>
  );
}

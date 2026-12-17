import { useEffect, useRef } from 'react';
import image1 from '../../../../assets/images/about/about-img1.jpg';
import image2 from '../../../../assets/images/about/about-img2.jpg';
import './CompanyStory.css';

const services = [
  { title: 'Legal checks', text: 'We verify titles and paperwork before you commit.' },
  { title: 'Tenant screening', text: 'Know who is moving in before you hand over the keys.' },
  { title: 'Photo inspections', text: 'See your property’s condition through periodic photo updates.' },
  { title: 'Upkeep and records', text: 'We handle maintenance and help recover missing documents.' },
];

export default function CompanyStory() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const stage = root.querySelector('.cs-stage');

    // text and cards rise when they reach the screen
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    root.querySelectorAll('.cs-rise').forEach((el) => observer.observe(el));

    // photos follow the scroll
    const onScroll = () => {
      const { top } = stage.getBoundingClientRect();
      const p = (window.innerHeight - top) / (window.innerHeight * 0.85);
      stage.style.setProperty('--p', Math.min(1, Math.max(0, p)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section className="cs pt-115 pb-115" ref={rootRef}>
      <div className="container">
        <header className="cs-head">
          <span className="cs-label cs-rise">About Galaxy Ventures</span>
          <h2 className="cs-rise" style={{ '--d': '0.1s' }}>Your property, cared for like it’s ours.</h2>
          <p className="cs-rise" style={{ '--d': '0.2s' }}>
            We advise, verify and manage homes, open plots and commercial spaces, with a clear process from the first
            conversation onwards.
          </p>
        </header>

        <div className="cs-stage">
          <div className="cs-hero">
            <img src={image1} alt="Galaxy Ventures architectural exterior" />
          </div>
          <figure className="cs-float">
            <img src={image2} alt="Modern luxury villa architecture" />
            <figcaption>Villas, penthouses, plots and commercial assets</figcaption>
          </figure>
        </div>

        <div className="cs-services">
          {services.map(({ title, text }, i) => (
            <article key={title} className="cs-card cs-rise" style={{ '--d': `${i * 0.14}s` }}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
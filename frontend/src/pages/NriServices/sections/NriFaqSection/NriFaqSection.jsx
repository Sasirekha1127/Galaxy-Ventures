import { useEffect, useState } from 'react';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import './NriFaqSection.css';

export default function NriFaqSection({ sections, faqs = [] }) {
  const [openFaqId, setOpenFaqId] = useState(null);

  useEffect(() => {
    if (faqs.length > 0) {
      setOpenFaqId((prev) => prev ?? faqs[0].id);
    }
  }, [faqs]);

  return (
    <section className="nri-faq-sec pt-110 pb-100">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <SectionTitle
              label={sections?.faqEyebrow || 'Common Questions'}
              title={sections?.faqHeading || 'Frequently Asked Questions'}
              before
              className="text-center mb-55"
            />
          </div>
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-9">
            <div className="nri-faq-list">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <article
                    key={faq.id}
                    className={`nri-faq-item${isOpen ? ' is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="nri-faq-q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    >
                      <span className="nri-faq-q__num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="nri-faq-q__text">{faq.question}</span>
                      <span className="nri-faq-q__toggle" aria-hidden="true">
                        <i className={`far ${isOpen ? 'fa-minus' : 'fa-plus'}`} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="nri-faq-a">
                        <p>{faq.answer}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

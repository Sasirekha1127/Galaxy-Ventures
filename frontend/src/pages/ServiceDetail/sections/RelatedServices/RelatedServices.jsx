import DoorServiceCard from '../../../../components/common/DoorServiceCard/DoorServiceCard';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { services } from '../../../../data/services';
import { PATHS, getServiceDetailPath } from '../../../../routes/paths';
import './RelatedServices.css';

export default function RelatedServices({ currentId, category }) {
  const sameCategory = services.filter((s) => s.id !== currentId && s.category === category);
  const others = services.filter((s) => s.id !== currentId && s.category !== category);
  const related = [...sameCategory, ...others].slice(0, 3);

  return (
    <section className="sd-related gray-bg pt-100 pb-100">
      <div className="container">
        <div className="row align-items-end justify-content-between mb-45 gy-3">
          <div className="col-lg-8">
            <SectionTitle
              label="More Property Care"
              title="Related Management Services"
              animated={false}
              className="mb-0"
            />
          </div>
          <div className="col-lg-4 text-lg-end">
            <ThemeButton to={PATHS.services}>View All Services</ThemeButton>
          </div>
        </div>

        <div className="row gy-5 sd-related-grid">
          {related.map((item) => (
            <div className="col-xl-4 col-md-6 col-sm-12" key={item.id}>
              <DoorServiceCard
                title={item.title}
                image={item.image}
                description={item.description}
                path={getServiceDetailPath(item.id)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

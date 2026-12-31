import DoorServiceCard from '../../../../components/common/DoorServiceCard/DoorServiceCard';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { useSite } from '../../../../context/SiteContext';
import { PATHS, getServiceDetailPath } from '../../../../routes/paths';
import { resolveMediaUrl } from '../../../../services/api';
import './RelatedServices.css';

export default function RelatedServices({ relatedServices = [] }) {
  const { settings } = useSite();
  if (!relatedServices || relatedServices.length === 0) return null;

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
          {relatedServices.map((item) => (
            <div className="col-xl-4 col-md-6 col-sm-12" key={item.id}>
              <DoorServiceCard
                title={item.title}
                image={resolveMediaUrl(item.image)}
                description={item.description}
                path={getServiceDetailPath(item.slug || item.id)}
                buttonText={settings?.serviceCardBtnText || 'View service'}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

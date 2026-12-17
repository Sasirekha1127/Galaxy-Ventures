import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import pageBackground from '../../../assets/images/common/page-bg.jpg';
import { PATHS } from '../../../routes/paths';
import { bgImage } from '../../../utils/bgImage';
import './PageHero.css';

export default function PageHero({ title, crumb = title, crumbs }) {
  const breadcrumbItems = crumbs ?? [<Link to={PATHS.home}>Home</Link>, crumb];

  return (
    <section className="page-hero bg_cover p-r z-1" style={bgImage(pageBackground)}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="page-content text-center">
              <h1>{title}</h1>
              <ul>
                {breadcrumbItems.map((item, index) => (
                  <Fragment key={index}>
                    <li>{item}</li>{' '}
                  </Fragment>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

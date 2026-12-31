import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../../../context/SiteContext';
import { PATHS } from '../../../routes/paths';
import { resolveMediaUrl } from '../../../services/api';
import { bgImage } from '../../../utils/bgImage';
import { FALLBACK_IMAGE_SRC } from '../../../utils/imageFallback';
import './PageHero.css';

export default function PageHero({ title, crumb = title, crumbs, backgroundImage }) {
  const { settings } = useSite();
  const breadcrumbItems = crumbs ?? [<Link to={PATHS.home}>Home</Link>, crumb];
  const bgUrl = resolveMediaUrl(backgroundImage || settings?.pageHeroBgImage);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [bgUrl]);

  const activeBg = imgFailed || !bgUrl ? FALLBACK_IMAGE_SRC : bgUrl;

  return (
    <section
      className="page-hero bg_cover p-r z-1"
      style={bgImage(activeBg)}
    >
      {bgUrl && !imgFailed && (
        <img
          src={bgUrl}
          alt=""
          style={{ display: 'none' }}
          onError={() => setImgFailed(true)}
        />
      )}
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

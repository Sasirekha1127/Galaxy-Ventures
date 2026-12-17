import { Fragment } from 'react';
import { preventSubmit } from '../../../../utils/preventSubmit';
import './BlogPagination.css';

const PAGE_LINKS = ['01', '02', '03', 'arrow'];

export default function BlogPagination() {
  return (
    <div className="theme-pagination text-center mt-40" data-aos="fade-up" data-aos-duration="1000">
      <ul>
        {PAGE_LINKS.map((item) => (
          <Fragment key={item}>
            <li>
              <a href="#" onClick={preventSubmit}>
                {item === 'arrow' ? <i className="far fa-arrow-right" /> : item}
              </a>
            </li>{' '}
          </Fragment>
        ))}
      </ul>
    </div>
  );
}

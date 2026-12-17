import { Fragment } from 'react';

const Anchor = ({ icon, href }) => (
  <a href={href}>
    <i className={`fab ${icon}`} />
  </a>
);

// The spaces between items are intentional: the theme relies on them for spacing.
export default function SocialLinks({ links, className = 'social-box', asList = false }) {
  const Wrapper = asList ? 'ul' : 'div';

  return (
    <Wrapper className={className}>
      {links.map((link) => (
        <Fragment key={link.icon}>
          {asList ? (
            <li>
              <Anchor {...link} />
            </li>
          ) : (
            <Anchor {...link} />
          )}{' '}
        </Fragment>
      ))}
    </Wrapper>
  );
}

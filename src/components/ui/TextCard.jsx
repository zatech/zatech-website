import PropTypes from 'prop-types';
import './TextCard.css';
import scrollSectionIntoView from '../../utils/scrollToSection';

// TextCard component to display a card with title, content, and optional highlighted text
function TextCard({ title, content, highlight, highlightHref, gridArea }) {
  // In-page links (#section) scroll smoothly below the fixed navbar.
  const handleHighlightClick = (event) => {
    if (!highlightHref || !highlightHref.startsWith('#')) return;
    event.preventDefault();
    scrollSectionIntoView(highlightHref.slice(1), { offset: 24 });
    if (typeof window !== 'undefined' && window.location.hash !== highlightHref) {
      window.history.replaceState(null, '', highlightHref);
    }
  };

  return (
    <div className={`text-card ${gridArea ? `grid-area-${gridArea}` : ''}`}>
      <h3 className="text-card-title">{title}</h3>
      <div className="text-card-content">
        {content.split('\n\n').map((paragraph, index) => {
          if (highlight && paragraph.includes(highlight)) {
            const parts = paragraph.split(highlight);
            return (
              <p key={index}>
                {parts[0]}
                {highlightHref ? (
                  <a
                    className="text-highlight"
                    href={highlightHref}
                    onClick={handleHighlightClick}
                    target={highlightHref.startsWith('http') ? '_blank' : undefined}
                    rel={highlightHref.startsWith('http') ? 'noreferrer' : undefined}
                  >
                    {highlight}
                  </a>
                ) : (
                  <strong className="text-highlight">{highlight}</strong>
                )}
                {parts[1]}
              </p>
            );
          }
          return <p key={index}>{paragraph}</p>;
        })}
      </div>
    </div>
  );
}

// Prop types validation
TextCard.propTypes = {
  title: PropTypes.string.isRequired,
  content: PropTypes.string.isRequired,
  highlight: PropTypes.string,
  highlightHref: PropTypes.string,
  gridArea: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default TextCard;

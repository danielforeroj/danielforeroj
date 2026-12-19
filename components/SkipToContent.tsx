
import React from 'react';
import { useUi } from '../lib/i18n';

const SkipToContent: React.FC = () => {
  const t = useUi();
  return (
    <a 
      href="#main-content" 
      className="skip-link"
    >
      {t.skipToContent}
    </a>
  );
};

export default SkipToContent;

import React from 'react';
import { useAppContext } from './AppContext';

const Footer: React.FC = () => {
  const { t } = useAppContext();
  return (
    <footer className="bg-gray-100 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-auto">
      <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8 text-center text-gray-500 dark:text-gray-400">
        <div className="space-y-2 text-sm">
          <p className="font-semibold text-gray-700 dark:text-gray-200">{t.footer.owner}</p>
          <p>{t.footer.address}</p>
          <p>{t.footer.contact}</p>
          <p>{t.footer.developer}</p>
        </div>
        <p className="text-center text-sm mt-6 text-gray-400 dark:text-gray-500">
          © {new Date().getFullYear()} {t.appName}. {t.footer.rights}.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
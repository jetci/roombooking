
import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { AppProvider } from './components/AppContext';

import dayjs from 'dayjs';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import buddhistEra from 'dayjs/plugin/buddhistEra';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import 'dayjs/locale/th';

dayjs.extend(localizedFormat);
dayjs.extend(buddhistEra);
dayjs.extend(isSameOrBefore);
dayjs.locale('th');


const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <AppProvider>
      <HashRouter>
        <App />
      </HashRouter>
    </AppProvider>
  </React.StrictMode>
);
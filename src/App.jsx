import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryParamProvider } from 'use-query-params';
import { ReactRouter6Adapter } from 'use-query-params/adapters/react-router-6';
import queryString from 'query-string';
import { AuthProvider } from './providers/AuthProvider';
import { themeContext } from './theme/ThemeContext';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryProvider } from './providers/QueryProvider';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ModalsProvider } from '@mantine/modals';
import CustomModalProvider from './providers/CustomModalProvider';
import AppRoutes from './routes/AppRoutes';
import { useEffect } from 'react';
import { getStoredLanguage, setDocumentDirection } from './utils/directionHandler';
import useGoogleTranslate from './utils/useGoogleTranslate';
import '@mantine/dates/styles.css';
import ForceDollarSymbol from './utils/ForceDollarSymbol';

function App() {
  // Load Google Translate globally
  useGoogleTranslate();

  useEffect(() => {
    const preferredLanguage = getStoredLanguage();
    setDocumentDirection(preferredLanguage);
  }, []);

  return (
    <div>

       <ForceDollarSymbol />
      <div id="google_translate_element" style={{ display: "none" }} />

      <QueryParamProvider
        adapter={ReactRouter6Adapter}
        options={{
          searchStringToObject: queryString.parse,
          objectToSearchString: queryString.stringify,
        }}
      >
        <MantineProvider theme={themeContext} withGlobalStyles withNormalizeCSS>
          <Notifications />
          <QueryProvider>
            <GoogleOAuthProvider clientId='241392926169-bn35d0tt28mrpqvjcmpmnkpostsr0ji4.apps.googleusercontent.com'>
              <AuthProvider>
                <ModalsProvider>
                  <CustomModalProvider />
                  <AppRoutes />
                </ModalsProvider>
              </AuthProvider>
            </GoogleOAuthProvider>
          </QueryProvider>
        </MantineProvider>
      </QueryParamProvider>
    </div>
  );
}

export default App;
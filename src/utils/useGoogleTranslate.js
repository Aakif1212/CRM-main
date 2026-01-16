import { useEffect, useRef } from 'react';

const useGoogleTranslate = () => {
    const scriptRef = useRef(null);
    const initRef = useRef(false);

    useEffect(() => {
        if (initRef.current) return;

        // Define the initialization function
        window.googleTranslateElementInit = () => {
            new window.google.translate.TranslateElement(
                {
                    pageLanguage: 'en', // Default source language
                    includedLanguages: 'en,iw', // English + Hebrew (must use "iw")
                    autoDisplay: false, // Don't auto-translate on load
                },
                'google_translate_element'
            );
        };

        // Load the Google Translate script dynamically
        const script = document.createElement('script');
        script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        script.async = true;
        document.body.appendChild(script);
        scriptRef.current = script;

        initRef.current = true;

        // Cleanup
        return () => {
            if (scriptRef.current) {
                document.body.removeChild(scriptRef.current);
            }
        };
    }, []);
};

export default useGoogleTranslate;

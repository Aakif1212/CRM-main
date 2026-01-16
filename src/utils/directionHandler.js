export const getDirection = (language) => {
    const rtlLanguages = ['he', 'ar', 'fa', 'ur', 'ps', 'sd', 'ku'];
    return rtlLanguages.includes(language) ? 'rtl' : 'ltr';
};

export const setDocumentDirection = (language) => {
    const direction = getDirection(language);
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
    document.body.classList.toggle('rtl', direction === 'rtl');
    document.body.classList.toggle('ltr', direction === 'ltr');

    // Store the language preference
    localStorage.setItem('preferredLanguage', language);
    localStorage.setItem('preferredDirection', direction);
};

export const isRTL = (language) => {
    return getDirection(language) === 'rtl';
};

export const getStoredLanguage = () => {
    return localStorage.getItem('preferredLanguage') || 'en';
};
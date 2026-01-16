export default {
    backend: {
        baseURL: import.meta.env.VITE_PUBLIC_BASE_URL,
    },
    mapbox: {
        token: import.meta.env.VITE_MAPBOX_TOKEN
    },
    google: {
        clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        apiKey: import.meta.env.VITE_GOOGLE_API_KEY,
        mapId: import.meta.env.VITE_GOOGLE_MAP_ID
    },
    geoserver: {
        baseURL: import.meta.env.VITE_PUBLIC_GEOSERVER_BASE_URL,
    },
    openAI: {
        apiKey: import.meta.env.VITE_OPENAI_API_KEY
    },
    aws: {
        bucketName: import.meta.env.VITE_PUBLIC_MEDIA_BUCKET
    }

};  
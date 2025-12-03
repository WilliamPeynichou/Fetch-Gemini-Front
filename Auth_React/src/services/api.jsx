// Configuration de l'URL de l'API backend
// En développement, utilise le proxy Vite si disponible, sinon l'URL complète
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : 'http://localhost:3000');

// logique d inscription
export async function register(email, password, birthdate = null, bornLocation = null, gender = null) {
    try {
        // Vérifier que les données sont bien définies
        // birthdate doit être au format "YYYY-MM-DD HH:mm:ss"
        if (!email || !password || !birthdate || !bornLocation || !gender) {
            throw new Error('Email, mot de passe, date de naissance (avec heure), lieu de naissance et genre sont requis');
        }
        
        // Vérifier le format de la date (doit contenir date et heure)
        if (!birthdate.includes(' ') || birthdate.split(' ').length !== 2) {
            throw new Error('Format de date invalide. Format attendu: YYYY-MM-DD HH:mm:ss');
        }
        
        const requestBody = { 
            email, 
            password,
            birthdate, // Format: "YYYY-MM-DD HH:mm:ss"
            bornLocation,
            gender
        };
        console.log('Données envoyées:', { ...requestBody, password: '***' }); // Debug (masquer le mot de passe)
        console.log('URL appelée:', `${API_URL}/api/auth/register`); // Debug
        
        // on envoie les données à l'API
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            // on envoie les données à l'API sur format JSON
            body: JSON.stringify(requestBody),
        });
        
        console.log('Statut de la réponse:', response.status); // Debug
        
        const contentType = response.headers.get('content-type');
        let data;
        
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            console.error('Réponse non-JSON reçue:', text); // Debug
            throw new Error('Réponse invalide de l\'API');
        }
        
        console.log('Données reçues:', data); // Debug

        //gestion des erreurs
        if (!response.ok || (data.success === false)) {
            const errorMessage = data.error || data.Error || data.message || 'Inscription a échoué';
            throw new Error(errorMessage);
        }
        return data;
    } catch (error) {
        console.error('Erreur lors de l\'inscription:', error); // Debug
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error('Impossible de contacter le serveur. Vérifiez que le backend est démarré sur le port 3000.');
        }
        throw error;
    }
}


//logique de connexion
export async function login(email, password) {
    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });
        
        console.log('URL appelée:', `${API_URL}/api/auth/login`); // Debug
        console.log('Statut de la réponse:', response.status); // Debug
        
        // Vérifier le type de contenu avant de parser
        const contentType = response.headers.get('content-type');
        let data;
        
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            console.error('Réponse non-JSON reçue:', text); // Debug
            throw new Error('Réponse invalide de l\'API');
        }
        
        console.log('Données reçues:', data); // Debug
        
        //gestion des erreurs
        if (!response.ok || (data.success === false)) {
            const errorMessage = data.error || data.Error || data.message || `Erreur ${response.status}: Connexion a échoué`;
            throw new Error(errorMessage);
        }
        
        // Retourner les données (le token devrait être dans data.token ou data.data.token)
        return data;
    } catch (error) {
        console.error('Erreur lors de l\'appel API:', error); // Debug
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error('Impossible de contacter le serveur. Vérifiez que le backend est démarré sur le port 3000.');
        }
        throw error;
    }
}

// Fonction helper pour obtenir l'ID utilisateur
function getUserId() {
    // Essayer de récupérer l'ID depuis le localStorage (stocké lors de la connexion)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
        try {
            const user = JSON.parse(storedUser);
            if (user.id) {
                return user.id;
            }
        } catch (e) {
            console.warn('Erreur lors du parsing du user stocké:', e);
        }
    }
    
    // Essayer de décoder le token JWT pour extraire l'ID
    const token = localStorage.getItem('token');
    if (token) {
        try {
            // Décoder le token JWT (format: header.payload.signature)
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            const decoded = JSON.parse(jsonPayload);
            if (decoded.id || decoded.userId || decoded.sub) {
                return decoded.id || decoded.userId || decoded.sub;
            }
        } catch (e) {
            console.warn('Impossible de décoder le token:', e);
        }
    }
    
    return null;
}

//fonction pour récupérer le profil utilisateur
export async function getUserProfile(userId = null) {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            throw new Error('Token non trouvé. Veuillez vous connecter.');
        }
        
        // Récupérer l'ID utilisateur si non fourni
        const id = userId || getUserId();
        
        if (!id) {
            throw new Error('ID utilisateur non trouvé. Veuillez vous reconnecter.');
        }
        
        const url = `${API_URL}/api/user/${id}`;
        console.log('URL appelée:', url); // Debug
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('Statut de la réponse:', response.status); // Debug
        
        const contentType = response.headers.get('content-type') || '';
        let data;
        
        // Vérifier si la réponse est en JSON
        if (contentType.includes('application/json')) {
            try {
                data = await response.json();
            } catch (parseError) {
                console.error('Erreur lors du parsing JSON:', parseError);
                const text = await response.text();
                console.error('Contenu reçu:', text);
                throw new Error('Réponse JSON invalide de l\'API');
            }
        } else {
            // Si ce n'est pas du JSON, essayer de parser quand même
            const text = await response.text();
            console.error('Réponse non-JSON reçue:', text); // Debug
            console.error('Content-Type:', contentType); // Debug
            
            // Si c'est du HTML (erreur 404, etc.), donner un message plus clair
            if (text.includes('<!DOCTYPE html>') || text.includes('<html')) {
                if (response.status === 404) {
                    throw new Error('Utilisateur non trouvé. Vérifiez que l\'ID utilisateur est correct.');
                }
                throw new Error(`Erreur serveur (${response.status}): L'API retourne du HTML au lieu de JSON`);
            }
            
            // Essayer de parser comme JSON malgré le Content-Type
            try {
                data = JSON.parse(text);
            } catch (parseError) {
                throw new Error(`Réponse invalide de l'API (${response.status}): ${text.substring(0, 100)}`);
            }
        }
        
        console.log('Données reçues:', data); // Debug
        
        // Gestion des erreurs
        if (!response.ok || (data.success === false)) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                throw new Error('Session expirée. Veuillez vous reconnecter.');
            }
            if (response.status === 404) {
                throw new Error('Utilisateur non trouvé. Vérifiez que l\'ID utilisateur est correct.');
            }
            if (response.status === 400) {
                throw new Error('ID invalide. Veuillez vous reconnecter.');
            }
            const errorMessage = data.error || data.Error || data.message || `Erreur ${response.status}: Impossible de récupérer le profil`;
            throw new Error(errorMessage);
        }
        
        // Retourner les données utilisateur selon le format de réponse du backend
        // Format attendu: { success: true, user: {...}, data: {...} }
        return data.user || data.data || data;
    } catch (error) {
        console.error('Erreur lors de la récupération du profil:', error); // Debug
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error('Impossible de contacter le serveur. Vérifiez que le backend est démarré sur le port 3000.');
        }
        throw error;
    }
}

//fonction pour récupérer l'horoscope
export async function getHoroscope() {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            throw new Error('Token non trouvé. Veuillez vous connecter.');
        }
        
        const response = await fetch(`${API_URL}/api/ai/horoscope`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('URL appelée:', `${API_URL}/api/ai/horoscope`); // Debug
        console.log('Statut de la réponse:', response.status); // Debug
        
        const contentType = response.headers.get('content-type') || '';
        let data;
        
        // Vérifier si la réponse est en JSON
        if (contentType.includes('application/json')) {
            try {
                data = await response.json();
            } catch (parseError) {
                console.error('Erreur lors du parsing JSON:', parseError);
                const text = await response.text();
                console.error('Contenu reçu:', text);
                throw new Error('Réponse JSON invalide de l\'API');
            }
        } else {
            const text = await response.text();
            console.error('Réponse non-JSON reçue:', text); // Debug
            throw new Error('Réponse invalide de l\'API');
        }
        
        console.log('Données horoscope reçues:', data); // Debug
        
        // Gestion des erreurs
        if (!response.ok || (data.success === false)) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                throw new Error('Session expirée. Veuillez vous reconnecter.');
            }
            if (response.status === 400) {
                throw new Error(data.message || 'Date de naissance manquante pour générer l\'horoscope');
            }
            const errorMessage = data.error || data.message || `Erreur ${response.status}: Impossible de récupérer l'horoscope`;
            throw new Error(errorMessage);
        }
        
        // Transformer les données du backend en format attendu par le composant Astro
        if (data.success && data.data) {
            const astroData = data.data;
            
            // Mapping des clés backend vers les éléments astrologiques
            const astroMapping = [
                {
                    symbol: '🌙',
                    name: 'Signe lunaire',
                    description: 'Position de la Lune à ta naissance',
                    meaning: 'Représente tes émotions, ton monde intérieur, ta sensibilité',
                    key: 'Lune'
                },
                {
                    symbol: '☿',
                    name: 'Mercure',
                    description: 'Signe où se trouve Mercure',
                    meaning: 'Parle de ta manière de penser, de communiquer, d\'apprendre',
                    key: 'Mercure'
                },
                {
                    symbol: '♀',
                    name: 'Vénus',
                    description: 'Ta façon d\'aimer, ton esthétique, tes relations',
                    meaning: 'Ta façon d\'aimer, ton esthétique, tes relations',
                    key: 'Vénus'
                },
                {
                    symbol: '♂',
                    name: 'Mars',
                    description: 'Ton énergie, ta motivation, ta manière d\'agir',
                    meaning: 'Ton énergie, ta motivation, ta manière d\'agir',
                    key: 'Mars'
                },
                {
                    symbol: '🌅',
                    name: 'Ascendant',
                    description: 'Le signe qui se levait à l\'horizon à ta naissance',
                    meaning: 'Représente l\'image que tu donnes au premier abord, ton style d\'expression',
                    key: 'Ascendant'
                }
            ];
            
            // Transformer les données en tableau d'éléments astrologiques
            // Transformer les données en tableau d'éléments astrologiques
            // Le backend renvoie les descriptions complètes dans les champs Lune, Mercure, etc.
            const transformedData = astroMapping.map(item => ({
                symbol: item.symbol,
                name: item.name,
                description: item.description,
                meaning: item.meaning,
                // Le backend renvoie la description complète dans le champ correspondant
                value: astroData[item.key] || 'Non calculé',
                // Ajouter le signe astrologique principal pour tous les éléments
                signeAstrologique: astroData.signeAstrologique || null
            }));
            
            // Retourner directement le tableau pour le composant Astro
            return transformedData;
        }
        
        return null;
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'horoscope:', error); // Debug
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error('Impossible de contacter le serveur. Vérifiez que le backend est démarré sur le port 3000.');
        }
        throw error;
    }
}

//fonction pour récupérer l'horoscope du jour
export async function getDailyHoroscope() {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            throw new Error('Token non trouvé. Veuillez vous connecter.');
        }
        
        const response = await fetch(`${API_URL}/api/ai/horoscope/daily`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('URL appelée:', `${API_URL}/api/ai/horoscope/daily`); // Debug
        console.log('Statut de la réponse:', response.status); // Debug
        
        const contentType = response.headers.get('content-type') || '';
        let data;
        
        // Vérifier si la réponse est en JSON
        if (contentType.includes('application/json')) {
            try {
                data = await response.json();
            } catch (parseError) {
                console.error('Erreur lors du parsing JSON:', parseError);
                const text = await response.text();
                console.error('Contenu reçu:', text);
                throw new Error('Réponse JSON invalide de l\'API');
            }
        } else {
            const text = await response.text();
            console.error('Réponse non-JSON reçue:', text); // Debug
            throw new Error('Réponse invalide de l\'API');
        }
        
        console.log('Données horoscope du jour reçues:', data); // Debug
        
        // Gestion des erreurs
        if (!response.ok || (data.success === false)) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                throw new Error('Session expirée. Veuillez vous reconnecter.');
            }
            const errorMessage = data.error || data.message || `Erreur ${response.status}: Impossible de récupérer l'horoscope du jour`;
            throw new Error(errorMessage);
        }
        
        // Retourner les données de l'horoscope du jour
        return data.horoscope || data.data?.horoscope || data.data || data;
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'horoscope du jour:', error); // Debug
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error('Impossible de contacter le serveur. Vérifiez que le backend est démarré sur le port 3000.');
        }
        throw error;
    }
}

//fonction pour récupérer les conseils de mood basés sur l'horoscope du jour
export async function getMoodTips(mood = '') {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            throw new Error('Token non trouvé. Veuillez vous connecter.');
        }
        
        const response = await fetch(`${API_URL}/api/ai/mood-tips`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ mood: mood || '' })
        });
        
        console.log('URL appelée:', `${API_URL}/api/ai/mood-tips`); // Debug
        console.log('Statut de la réponse:', response.status); // Debug
        
        const contentType = response.headers.get('content-type') || '';
        let data;
        
        // Vérifier si la réponse est en JSON
        if (contentType.includes('application/json')) {
            try {
                data = await response.json();
            } catch (parseError) {
                console.error('Erreur lors du parsing JSON:', parseError);
                const text = await response.text();
                console.error('Contenu reçu:', text);
                throw new Error('Réponse JSON invalide de l\'API');
            }
        } else {
            const text = await response.text();
            console.error('Réponse non-JSON reçue:', text); // Debug
            throw new Error('Réponse invalide de l\'API');
        }
        
        console.log('Données mood tips reçues:', data); // Debug
        
        // Gestion des erreurs
        if (!response.ok || (data.success === false)) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                throw new Error('Session expirée. Veuillez vous reconnecter.');
            }
            const errorMessage = data.error || data.message || `Erreur ${response.status}: Impossible de récupérer les conseils de mood`;
            throw new Error(errorMessage);
        }
        
        // Retourner les données des conseils de mood
        return data.tips || data.data?.tips || data.data || data;
    } catch (error) {
        console.error('Erreur lors de la récupération des conseils de mood:', error); // Debug
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error('Impossible de contacter le serveur. Vérifiez que le backend est démarré sur le port 3000.');
        }
        throw error;
    }
}

//fonction de deconnexion
export async function logout() {
    try {
        const token = localStorage.getItem('token');
        
        // Si un token existe, on peut appeler l'endpoint de déconnexion du backend
        if (token) {
            try {
                const response = await fetch(`${API_URL}/api/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                });
                
                // Même si l'appel échoue, on supprime le token localement
                if (response.ok) {
                    const data = await response.json();
                    console.log('Déconnexion réussie:', data);
                }
            } catch (error) {
                console.warn('Erreur lors de la déconnexion côté serveur:', error);
                // On continue quand même pour supprimer le token local
            }
        }
        
        // Supprimer le token et les données utilisateur du localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        console.log('Déconnexion effectuée');
        return { success: true, message: 'Déconnexion réussie' };
    } catch (error) {
        console.error('Erreur lors de la déconnexion:', error);
        // Même en cas d'erreur, on supprime le token localement
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        throw error;
    }
}
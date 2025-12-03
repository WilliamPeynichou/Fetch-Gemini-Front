import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { logout, getUserProfile } from '../services/api.jsx';
import Astro from './horoscope/astro';
import ProfilAstro from './horoscope/profilAstro';
import Mood from './horoscope/mood';


const Profil = () => {
    const { id } = useParams(); // Récupérer l'ID depuis l'URL
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [logoutLoading, setLogoutLoading] = useState(false);
    const navigate = useNavigate();
    

    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            // Si l'ID n'est pas dans l'URL mais qu'on a un ID dans localStorage, rediriger
            if (!id) {
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    try {
                        const parsedUser = JSON.parse(storedUser);
                        if (parsedUser.id) {
                            navigate(`/profil/${parsedUser.id}`, { replace: true });
                            return;
                        }
                    } catch (e) {
                        console.warn('Erreur lors du parsing du user stocké:', e);
                    }
                }
            }

            try {
                setLoading(true);
                setError('');
                
                // Utiliser l'ID de l'URL ou récupérer depuis localStorage/token
                const userId = id || null;
                
                // Essayer de récupérer depuis l'API
                try {
                    const userData = await getUserProfile(userId);
                    console.log('Données utilisateur reçues depuis l\'API:', userData); // Debug
                    setUser(userData);
                    
                    // Le composant Astro fait maintenant son propre appel à l'API
                    // Plus besoin de récupérer les données ici
                    
                    // Si l'ID dans l'URL ne correspond pas, rediriger vers la bonne URL
                    if (userData.id && id && userData.id.toString() !== id.toString()) {
                        navigate(`/profil/${userData.id}`, { replace: true });
                    }
                } catch (apiError) {
                    console.warn('Erreur API, tentative avec localStorage:', apiError);
                    
                    // Si l'endpoint n'existe pas, utiliser les données du localStorage
                    const storedUser = localStorage.getItem('user');
                    if (storedUser) {
                        try {
                            const parsedUser = JSON.parse(storedUser);
                            console.log('Données utilisateur depuis localStorage:', parsedUser);
                            setUser(parsedUser);
                            setError('Données chargées depuis le cache local. L\'endpoint API n\'est pas disponible.');
                            
                            // Rediriger vers l'URL avec l'ID si ce n'est pas déjà fait
                            if (parsedUser.id && (!id || parsedUser.id.toString() !== id.toString())) {
                                navigate(`/profil/${parsedUser.id}`, { replace: true });
                            }
                        } catch (parseError) {
                            throw apiError; // Relancer l'erreur API si le parse échoue
                        }
                    } else {
                        throw apiError; // Relancer l'erreur si pas de données en cache
                    }
                }
            } catch (error) {
                console.error('Erreur lors de la récupération du profil:', error);
                setError(error.message || 'Erreur lors du chargement du profil');
                // Si le token est invalide, rediriger vers login
                if (error.message.includes('401') || error.message.includes('non autorisé') || error.message.includes('Session expirée')) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [navigate, id]);

    const handleLogout = async () => {
        try {
            setLogoutLoading(true);
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
            // Même en cas d'erreur, rediriger vers login car le token est supprimé
            navigate('/login');
        } finally {
            setLogoutLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <p>Chargement...</p>
            </div>
        );
    }

    if (error && !user) {
        return (
            <div className="error-container">
                <h1>Erreur</h1>
                <p className="error-message">{error}</p>
                <button onClick={() => navigate('/login')}>Retour à la connexion</button>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="no-user-container">
                <h1>Profil</h1>
                <p>Utilisateur non trouvé</p>
                <button onClick={() => navigate('/login')}>Retour à la connexion</button>
            </div>
        );
    }

    // Fonction pour formater le nom du champ (ex: "createdAt" -> "Créé le")
    const formatFieldName = (fieldName) => {
        const fieldNames = {
            id: 'ID',
            email: 'Email',
            username: 'Nom d\'utilisateur',
            name: 'Nom',
            lastname: 'Prénom',
            password: 'Mot de passe',
            birthdate: 'Date de naissance',
            birthtime: 'Heure de naissance',
            bornLocation: 'Lieu de naissance',
            gender: 'Genre',
        };
        
        return fieldNames[fieldName] || fieldName
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .trim();
    };

    // Fonction pour formater la valeur selon le type
    const formatValue = (key, value) => {
        // Ne pas afficher les mots de passe ou tokens
        if (key.toLowerCase().includes('password') || key.toLowerCase().includes('token')) {
            return '••••••••';
        }
        
        // Formater le genre
        if (key.toLowerCase() === 'gender') {
            const genderMap = {
                'male': 'Homme',
                'female': 'Femme',
                'other': 'Autre',
                'homme': 'Homme',
                'femme': 'Femme',
                'autre': 'Autre'
            };
            // Le backend stocke en français, donc on affiche directement avec la première lettre en majuscule
            const genderValue = value?.toLowerCase();
            if (genderMap[genderValue]) {
                return genderMap[genderValue];
            }
            // Si c'est déjà en français mais avec majuscule, on le formate
            if (value) {
                return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
            }
            return 'Non renseigné';
        }
        
        // Formater l'heure de naissance
        if (key.toLowerCase() === 'birthtime') {
            if (!value) return 'Non renseigné';
            // Format HH:MM
            try {
                const [hours, minutes] = value.split(':');
                return `${hours}:${minutes || '00'}`;
            } catch (e) {
                return value;
            }
        }
        
        // Formater les dates (gère le format MySQL "YYYY-MM-DD HH:mm:ss")
        if (key.toLowerCase().includes('date') || (key.toLowerCase().includes('at') && key.toLowerCase() !== 'birthtime')) {
            try {
                // Si la valeur contient un espace (format MySQL), la convertir en format ISO
                let dateValue = value;
                if (typeof value === 'string' && value.includes(' ') && !value.includes('T')) {
                    // Format MySQL: "YYYY-MM-DD HH:mm:ss" -> Format ISO: "YYYY-MM-DDTHH:mm:ss"
                    dateValue = value.replace(' ', 'T');
                }
                
                const date = new Date(dateValue);
                if (!isNaN(date.getTime())) {
                    return date.toLocaleString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                }
            } catch (e) {
                return value;
            }
        }
        
        // Formater les valeurs null/undefined
        if (value === null || value === undefined) {
            return 'Non renseigné';
        }
        
        // Formater les booléens
        if (typeof value === 'boolean') {
            return value ? 'Oui' : 'Non';
        }
        
        return value;
    };

    // Fonction pour obtenir tous les champs de l'objet user
    const getUserFields = () => {
        const fields = [];
        const excludedFields = ['password', 'token', 'refreshToken']; // Champs à exclure ou masquer
        
        for (const key in user) {
            if (user.hasOwnProperty(key) && !excludedFields.includes(key)) {
                fields.push({
                    key,
                    label: formatFieldName(key),
                    value: formatValue(key, user[key])
                });
            }
        }
        
        // Trier les champs pour mettre les plus importants en premier
        const priorityFields = ['id', 'email', 'username', 'name', 'lastname', 'role'];
        fields.sort((a, b) => {
            const aIndex = priorityFields.indexOf(a.key);
            const bIndex = priorityFields.indexOf(b.key);
            if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
            if (aIndex !== -1) return -1;
            if (bIndex !== -1) return 1;
            return a.label.localeCompare(b.label);
        });
        
        return fields;
    };

    const userFields = getUserFields();
    
    console.log('User object:', user); // Debug
    console.log('User fields:', userFields); // Debug

    console.log('Rendu du profil - user:', user, 'loading:', loading, 'error:', error); // Debug
    
    return (
        <div className="profil-wrapper">
            <div className="profil-container profil-container-centered">
                <h1 className="profil-title">Profil Utilisateur</h1>
                {error && <p className="profil-error-text">{error}</p>}
                
                {userFields.length === 0 ? (
                    <div className="profil-empty-state">
                        <p>Aucune donnée à afficher.</p>
                        <p className="profil-debug-text">
                            Objet user: {JSON.stringify(user, null, 2)}
                        </p>
                    </div>
                ) : (
                    <div className="profil-data">
                        <table className="profil-table">
                            <tbody>
                                {userFields.map((field, index) => (
                                    <tr key={field.key} className="profil-table-row">
                                        <td className="profil-table-label">{field.label}:</td>
                                        <td className="profil-table-value">{field.value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                
                <div className="profil-button-container">
                    <button 
                        onClick={handleLogout} 
                        disabled={logoutLoading}
                        className="logout-btn"
                    >
                        {logoutLoading ? 'Déconnexion...' : 'Déconnexion'}
                    </button>
                </div>
            </div>
            
            {/* Composant Astro - Horoscope du jour (appelle GET /api/ai/horoscope/daily) */}
            <Astro />
            
            {/* Composant Mood - Conseils de mood basés sur l'horoscope du jour (appelle POST /api/ai/mood-tips) */}
            <Mood />
        
        </div>
    );
}

export default Profil;
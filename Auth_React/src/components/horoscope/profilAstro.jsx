import React, { useState, useEffect } from 'react';
import { getHoroscope } from '../../services/api.jsx';
import './horoscope.css';

const Horoscope = () => {
    const [horoscopeData, setHoroscopeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fonction pour parser et extraire le texte depuis une réponse JSON
    const parseJsonText = (data) => {
        if (!data) return '';
        
        // Si c'est déjà une string, essayer de la parser comme JSON
        if (typeof data === 'string') {
            const trimmed = data.trim();
            if ((trimmed.startsWith('{') || trimmed.startsWith('[')) && (trimmed.endsWith('}') || trimmed.endsWith(']'))) {
                try {
                    const parsed = JSON.parse(data);
                    return parseJsonText(parsed);
                } catch (e) {
                    return data;
                }
            }
            // Décoder les caractères échappés JSON
            return data
                .replace(/\\n/g, '\n')
                .replace(/\\"/g, '"')
                .replace(/\\'/g, "'")
                .replace(/\\t/g, ' ')
                .replace(/\\r/g, '')
                .replace(/\\\\/g, '\\');
        }
        
        // Si c'est un objet, chercher le texte
        if (typeof data === 'object' && data !== null) {
            if (data.value && typeof data.value === 'string') {
                return parseJsonText(data.value);
            }
            if (data.text && typeof data.text === 'string') {
                return parseJsonText(data.text);
            }
            if (data.description && typeof data.description === 'string') {
                return parseJsonText(data.description);
            }
            if (data.message && typeof data.message === 'string') {
                return parseJsonText(data.message);
            }
            if (data.content && typeof data.content === 'string') {
                return parseJsonText(data.content);
            }
        }
        
        return '';
    };

    // Fonction pour nettoyer les strings des réponses du backend
    const cleanString = (text) => {
        if (!text) return '';
        
        // D'abord parser le JSON si nécessaire
        let parsedText = parseJsonText(text);
        
        // Convertir en string
        let cleaned = typeof parsedText === 'string' ? parsedText : String(parsedText);
        
        // Décoder les caractères échappés JSON
        cleaned = cleaned
            .replace(/\\n/g, '\n')
            .replace(/\\"/g, '"')
            .replace(/\\'/g, "'")
            .replace(/\\t/g, ' ')
            .replace(/\\r/g, '')
            .replace(/\\\\/g, '\\');
        
        // Supprimer les caractères spéciaux sauf les apostrophes et les caractères de base
        cleaned = cleaned.replace(/[^\w\s'.,!?;:àâäéèêëïîôùûüÿçÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ-]/g, ' ');
        
        // Remplacer les multiples espaces par un seul espace
        cleaned = cleaned.replace(/\s+/g, ' ');
        
        // Normaliser les sauts de ligne en espaces
        cleaned = cleaned.replace(/\n+/g, ' ');
        
        // Nettoyer les espaces en début et fin
        cleaned = cleaned.trim();
        
        return cleaned;
    };

    useEffect(() => {
        const fetchHoroscope = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getHoroscope();
                console.log('Données horoscope reçues dans profilAstro:', data); // Debug
                setHoroscopeData(data);
            } catch (err) {
                console.error('Erreur lors de la récupération de l\'horoscope:', err);
                setError(err.message || 'Erreur lors du chargement de l\'horoscope');
                setHoroscopeData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchHoroscope();
    }, []);

    if (loading) {
        return (
            <section className="horoscope-section">
                <div className="horoscope-container">
                    <h1 className="horoscope-title">Ton Horoscope</h1>
                    <div className="horoscope-card">
                        <div className="horoscope-loading">
                            <p>Chargement de ton horoscope...</p>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="horoscope-section">
                <div className="horoscope-container">
                    <h1 className="horoscope-title">Ton Horoscope</h1>
                    <div className="horoscope-card">
                        <div className="horoscope-error">
                            <p>{error}</p>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    // Vérifier si les données sont un tableau d'éléments astrologiques
    const horoscopeElements = Array.isArray(horoscopeData) ? horoscopeData : [];
    const hasAstroElements = horoscopeElements.length > 0;
    
    console.log('horoscopeData:', horoscopeData); // Debug
    console.log('horoscopeElements:', horoscopeElements); // Debug
    console.log('hasAstroElements:', hasAstroElements); // Debug

    if (!horoscopeData) {
        return (
            <section className="horoscope-section">
                <div className="horoscope-container">
                    <h1 className="horoscope-title">Profil Astrologique</h1>
                    <div className="horoscope-card">
                        <div className="horoscope-empty">
                            <p>Aucune donnée d'horoscope disponible pour le moment.</p>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    // Si ce n'est pas un tableau, essayer de convertir
    if (!Array.isArray(horoscopeData)) {
        console.warn('horoscopeData n\'est pas un tableau:', horoscopeData);
        return (
            <section className="horoscope-section">
                <div className="horoscope-container">
                    <h1 className="horoscope-title">Profil Astrologique</h1>
                    <div className="horoscope-card">
                        <div className="horoscope-empty">
                            <p>Format de données inattendu. Données reçues: {JSON.stringify(horoscopeData)}</p>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (horoscopeElements.length === 0) {
        return (
            <section className="horoscope-section">
                <div className="horoscope-container">
                    <h1 className="horoscope-title">Profil Astrologique</h1>
                    <div className="horoscope-card">
                        <div className="horoscope-empty">
                            <p>Aucune donnée d'horoscope disponible pour le moment.</p>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="horoscope-section">
            <div className="horoscope-container">
                <h1 className="horoscope-title">Profil Astrologique</h1>
                <div className="horoscope-card">
                    {/* Affichage des éléments astrologiques (Lune, Mars, Mercure, etc.) */}
                    <div className="horoscope-content">
                        {horoscopeElements.map((element, index) => {
                            // Vérifier que l'élément existe et a des données
                            if (!element) {
                                console.warn(`Élément ${index} est null ou undefined`);
                                return null;
                            }
                            
                            console.log(`Élément ${index}:`, element); // Debug
                            
                            return (
                                <div key={index} className="horoscope-element">
                                    <div className="horoscope-element-header">
                                        <span className="horoscope-symbol">{element.symbol || '✨'}</span>
                                        <h3 className="horoscope-element-name">{element.name || 'Élément astrologique'}</h3>
                                    </div>
                                    <div className="horoscope-element-body">
                                        {/* Description calculée (value) - c'est la description principale de la planète */}
                                        {element.value && element.value !== 'Non calculé' && element.value.trim() !== '' ? (
                                            <div className="horoscope-value-container">
                                                <p className="horoscope-value">
                                                    <strong>Description:</strong> {cleanString(element.value)}
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="horoscope-value-empty">
                                                Description non disponible pour {element.name || 'cet élément'}
                                            </p>
                                        )}
                                        
                                        {/* Description statique (description) - explication de ce que représente la planète */}
                                        {element.description && (
                                            <p className="horoscope-description">
                                                <strong>Qu'est-ce que c'est ?</strong> {cleanString(element.description)}
                                            </p>
                                        )}
                                        
                                        {/* Signification (meaning) - ce que cela signifie pour la personne */}
                                        {element.meaning && (
                                            <p className="horoscope-meaning">
                                                <strong>Signification:</strong> {cleanString(element.meaning)}
                                            </p>
                                        )}
                                        
                                        {/* Signe astrologique principal */}
                                        {element.signeAstrologique && (
                                            <p className="horoscope-signe">
                                                <strong>Signe astrologique:</strong> {cleanString(element.signeAstrologique)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Horoscope;
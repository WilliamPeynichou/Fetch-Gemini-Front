import React, { useState, useEffect } from 'react';
import { getDailyHoroscope } from '../../services/api.jsx';
import './horoscope.css';

const Astro = () => {
    const [horoscopeData, setHoroscopeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fonction pour parser et extraire le texte depuis une réponse JSON
    const parseJsonText = (data) => {
        if (!data) return '';
        
        // Si c'est déjà une string, essayer de la parser comme JSON
        if (typeof data === 'string') {
            // Si c'est une string JSON (commence par { ou [), essayer de la parser
            const trimmed = data.trim();
            if ((trimmed.startsWith('{') || trimmed.startsWith('[')) && trimmed.endsWith('}') || trimmed.endsWith(']')) {
                try {
                    const parsed = JSON.parse(data);
                    return parseJsonText(parsed); // Récursif pour extraire le texte
                } catch (e) {
                    // Si ce n'est pas du JSON valide, retourner la string telle quelle
                    return data;
                }
            }
            // Si c'est une string normale, décoder les caractères échappés JSON
            return data
                .replace(/\\n/g, '\n')
                .replace(/\\"/g, '"')
                .replace(/\\'/g, "'")
                .replace(/\\t/g, ' ')
                .replace(/\\r/g, '')
                .replace(/\\\\/g, '\\');
        }
        
        // Si c'est un objet, chercher le texte dans différentes propriétés
        if (typeof data === 'object' && data !== null) {
            // Chercher dans l'ordre de priorité
            if (data.horoscope && typeof data.horoscope === 'string') {
                return parseJsonText(data.horoscope);
            }
            if (data.text && typeof data.text === 'string') {
                return parseJsonText(data.text);
            }
            if (data.message && typeof data.message === 'string') {
                return parseJsonText(data.message);
            }
            if (data.content && typeof data.content === 'string') {
                return parseJsonText(data.content);
            }
            if (data.data) {
                return parseJsonText(data.data);
            }
            // Si c'est un objet sans propriété texte, essayer de convertir en string lisible
            if (Array.isArray(data)) {
                return data.map(item => parseJsonText(item)).filter(t => t).join('\n');
            }
        }
        
        return '';
    };

    // Fonction simple pour nettoyer les strings (pour sign, date, etc.)
    const cleanString = (text) => {
        if (!text) return '';
        
        // D'abord parser le JSON si nécessaire
        let parsedText = parseJsonText(text);
        
        // Convertir en string si ce n'est pas déjà le cas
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

    // Fonction pour nettoyer et formater le texte de l'horoscope
    const cleanAndFormatText = (text) => {
        if (!text) return [];
        
        // Convertir en string si ce n'est pas déjà le cas
        let cleanedText = typeof text === 'string' ? text : String(text);
        
        // Si le texte est vide après conversion, retourner un tableau vide
        if (!cleanedText || cleanedText.trim().length === 0) {
            return [];
        }
        
        // Supprimer les caractères spéciaux sauf les apostrophes et les caractères de base
        // Garder : lettres, chiffres, apostrophes, espaces, ponctuation de base (.,!?;:)
        // et les caractères accentués français
        cleanedText = cleanedText.replace(/[^\w\s'.,!?;:àâäéèêëïîôùûüÿçÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ-]/g, ' ');
        
        // Remplacer les multiples espaces par un seul espace
        cleanedText = cleanedText.replace(/\s+/g, ' ');
        
        // Remplacer les sauts de ligne multiples par un double saut de ligne (paragraphe)
        cleanedText = cleanedText.replace(/\n\s*\n+/g, '\n\n');
        
        // Normaliser les sauts de ligne simples en espaces
        cleanedText = cleanedText.replace(/\n/g, ' ');
        
        // Nettoyer les espaces en début et fin
        cleanedText = cleanedText.trim();
        
        // Si après nettoyage le texte est vide, retourner le texte original dans un tableau
        if (cleanedText.length === 0) {
            return [text];
        }
        
        // Séparer en paragraphes basés sur les doubles sauts de ligne ou les points suivis d'une majuscule
        let paragraphs = cleanedText
            .split(/\n\n+|\.\s+(?=[A-ZÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ])/)
            .map(p => p.trim())
            .filter(p => p.length > 0);
        
        // Si aucun paragraphe trouvé, retourner le texte nettoyé dans un tableau
        if (paragraphs.length === 0) {
            return [cleanedText];
        }
        
        // Si on n'a qu'un seul paragraphe, essayer de le diviser par phrases
        if (paragraphs.length === 1 && paragraphs[0].length > 150) {
            // Diviser par phrases (point, point d'exclamation, point d'interrogation suivis d'un espace et d'une majuscule)
            const sentences = paragraphs[0]
                .split(/(?<=[.!?])\s+(?=[A-ZÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ])/)
                .map(s => s.trim())
                .filter(s => s.length > 0);
            
            // Si on a des phrases, les grouper en paragraphes
            if (sentences.length > 0) {
                const groupedParagraphs = [];
                for (let i = 0; i < sentences.length; i += 2) {
                    const group = sentences.slice(i, i + 2).join(' ');
                    if (group) groupedParagraphs.push(group);
                }
                
                return groupedParagraphs.length > 0 ? groupedParagraphs : paragraphs;
            }
        }
        
        // Si les paragraphes sont trop courts, les regrouper
        if (paragraphs.length > 1) {
            const mergedParagraphs = [];
            let currentParagraph = '';
            
            for (let i = 0; i < paragraphs.length; i++) {
                const para = paragraphs[i];
                if (para.length < 100 && currentParagraph) {
                    // Fusionner avec le paragraphe précédent s'il est trop court
                    currentParagraph += ' ' + para;
                } else {
                    if (currentParagraph) {
                        mergedParagraphs.push(currentParagraph.trim());
                    }
                    currentParagraph = para;
                }
            }
            
            if (currentParagraph) {
                mergedParagraphs.push(currentParagraph.trim());
            }
            
            return mergedParagraphs.length > 0 ? mergedParagraphs : paragraphs;
        }
        
        return paragraphs;
    };

    // Fonction pour extraire le texte de l'horoscope depuis les données
    const getHoroscopeText = () => {
        if (!horoscopeData) return '';
        
        // Utiliser parseJsonText pour extraire le texte proprement
        const extractedText = parseJsonText(horoscopeData);
        
        if (extractedText) {
            return extractedText;
        }
        
        // Fallback : si parseJsonText ne trouve rien, essayer l'ancienne méthode
        if (typeof horoscopeData === 'string') {
            return horoscopeData;
        }
        
        if (typeof horoscopeData === 'object') {
            return horoscopeData.horoscope || 
                   horoscopeData.text || 
                   horoscopeData.message ||
                   horoscopeData.content ||
                   (horoscopeData.data && (horoscopeData.data.horoscope || horoscopeData.data.text)) ||
                   '';
        }
        
        return '';
    };

    useEffect(() => {
        const fetchDailyHoroscope = async () => {
            try {
                setLoading(true);
                setError(null);
                
                // Récupérer l'horoscope du jour via l'endpoint GET /api/ai/horoscope/daily
                const data = await getDailyHoroscope();
                setHoroscopeData(data);
            } catch (err) {
                console.error('Erreur lors de la récupération de l\'horoscope du jour:', err);
                setError(err.message || 'Erreur lors du chargement de l\'horoscope du jour');
                setHoroscopeData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchDailyHoroscope();
    }, []);

    return (
        <div className="astro-container">
            <h2 className="astro-title">
                Ton Horoscope du Jour
            </h2>
            
            <div className="astro-card">
                <div className="astro-scan-line"></div>
                
                {loading ? (
                    <div className="astro-empty-state">
                        <p className="astro-loading">Chargement de ton horoscope du jour...</p>
                    </div>
                ) : error ? (
                    <div className="astro-empty-state">
                        <p className="astro-error">{error}</p>
                    </div>
                ) : horoscopeData ? (
                    <div className="astro-horoscope-content">
                        {horoscopeData.sign && (
                            <div className="astro-sign-header">
                                <span className="astro-sign-icon">⭐</span>
                                <h3 className="astro-sign-name">{cleanString(horoscopeData.sign)}</h3>
                            </div>
                        )}
                        {horoscopeData.date && (
                            <p className="astro-date">Date: {cleanString(horoscopeData.date)}</p>
                        )}
                        <div className="astro-horoscope-text">
                            {(() => {
                                const text = getHoroscopeText();
                                if (!text) {
                                    // Si pas de texte trouvé, afficher les données brutes pour debug
                                    console.warn('Aucun texte trouvé dans horoscopeData:', horoscopeData);
                                    return (
                                        <p className="astro-paragraph">
                                            {JSON.stringify(horoscopeData)}
                                        </p>
                                    );
                                }
                                
                                const paragraphs = cleanAndFormatText(text);
                                
                                if (!paragraphs || paragraphs.length === 0) {
                                    // Si la fonction de formatage retourne un tableau vide, afficher le texte brut
                                    return (
                                        <p className="astro-paragraph">
                                            {text}
                                        </p>
                                    );
                                }
                                
                                return paragraphs.map((paragraph, index) => (
                                    <p key={index} className="astro-paragraph">
                                        {paragraph}
                                    </p>
                                ));
                            })()}
                        </div>
                    </div>
                ) : (
                    <div className="astro-empty-state">
                        <p className="astro-empty-text">
                            Aucun horoscope disponible pour le moment.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Astro;

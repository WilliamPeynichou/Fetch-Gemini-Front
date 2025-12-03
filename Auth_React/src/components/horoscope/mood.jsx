import React, { useState } from 'react';
import { getMoodTips } from '../../services/api.jsx';
import './mood.css';

const Mood = () => {
    const [moodInput, setMoodInput] = useState('');
    const [moodData, setMoodData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!moodInput.trim()) {
            setError('Veuillez saisir votre mood avant d\'envoyer la requête.');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            setMoodData(null);
            
            const data = await getMoodTips(moodInput.trim());
            setMoodData(data);
        } catch (err) {
            console.error('Erreur lors de la récupération des conseils de mood:', err);
            setError(err.message || 'Erreur lors du chargement des conseils de mood');
            setMoodData(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mood-container">
            <h2 className="mood-title">
                Conseils de Mood
            </h2>
            
            <div className="mood-card">
                <div className="mood-scan-line"></div>
                
                {/* Formulaire pour saisir le mood */}
                <form onSubmit={handleSubmit} className="mood-form">
                    <div className="mood-input-group">
                        <label htmlFor="mood-input" className="mood-label">
                            Décris ton mood actuel :
                        </label>
                        <textarea
                            id="mood-input"
                            className="mood-textarea"
                            value={moodInput}
                            onChange={(e) => setMoodInput(e.target.value)}
                            placeholder="Ex: Je me sens énergique et motivé aujourd'hui..."
                            rows={4}
                            disabled={loading}
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="mood-submit-btn"
                        disabled={loading || !moodInput.trim()}
                    >
                        {loading ? 'Envoi en cours...' : 'Obtenir des conseils'}
                    </button>
                </form>

                {/* Affichage des erreurs */}
                {error && (
                    <div className="mood-error-container">
                        <p className="mood-error">{error}</p>
                    </div>
                )}

                {/* Affichage des résultats */}
                {moodData && !loading && (
                    <div className="mood-content">
                        {typeof moodData === 'string' ? (
                            <div className="mood-text">
                                <p>{moodData}</p>
                            </div>
                        ) : Array.isArray(moodData) ? (
                            <div className="mood-tips-list">
                                {moodData.map((tip, index) => (
                                    <div key={index} className="mood-tip-item">
                                        <span className="mood-tip-icon">💡</span>
                                        <p className="mood-tip-text">{typeof tip === 'string' ? tip : JSON.stringify(tip)}</p>
                                    </div>
                                ))}
                            </div>
                        ) : moodData.tips ? (
                            Array.isArray(moodData.tips) ? (
                                <div className="mood-tips-list">
                                    {moodData.tips.map((tip, index) => (
                                        <div key={index} className="mood-tip-item">
                                            <span className="mood-tip-icon">💡</span>
                                            <p className="mood-tip-text">{typeof tip === 'string' ? tip : JSON.stringify(tip)}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="mood-text">
                                    <p>{moodData.tips}</p>
                                </div>
                            )
                        ) : (
                            <div className="mood-text">
                                <pre>{JSON.stringify(moodData, null, 2)}</pre>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Mood;

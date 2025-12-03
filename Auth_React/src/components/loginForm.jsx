import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/api.jsx';

function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            const response = await login(email, password);
            
            const token = response.token 
                || response.data?.token 
                || response.accessToken 
                || response.access_token
                || (response.success && response.data?.token);
            
            if (token) {
                localStorage.setItem('token', token);
                console.log('Token sauvegardé:', token); // Debug
                
                // Sauvegarder aussi les infos utilisateur si disponibles (important pour l'ID)
                const userData = response.user || response.data?.user || response.data;
                if (userData) {
                    localStorage.setItem('user', JSON.stringify(userData));
                    console.log('Données utilisateur sauvegardées:', userData); // Debug
                    
                    // Rediriger vers la page profil avec l'ID après connexion réussie
                    if (userData.id) {
                        navigate(`/profil/${userData.id}`);
                    } else {
                        // Si pas d'ID dans les données, essayer de le récupérer depuis le token
                        navigate('/profil');
                    }
                } else {
                    // Rediriger vers la page profil sans ID (sera géré par le composant)
                    navigate('/profil');
                }
            } else {
                console.error('Token non trouvé dans la réponse:', response); // Debug
                setMessage('Token non reçu de l\'API. Format de réponse: ' + JSON.stringify(response));
            setLoading(false);
            }
        } catch (error) {
            console.error('Erreur lors de la connexion:', error); // Debug
            setMessage(error.message || 'Erreur lors de la connexion');
            setLoading(false);
        }
    };

    return (
        <div className="login-form">
            <h2>Login</h2>
            <form onSubmit={handleSubmit}>
                <input 
                    type="email" 
                    placeholder="Email"
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required
                />
                <input 
                    type="password" 
                    placeholder="Password"
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Loading...' : 'Login'}
                </button>
                </form>
            {message && <p className="login-error-message">{message}</p>}
            <p>Don't have an account? <Link to="/register">Register</Link></p>
        </div>
    );
}

export default LoginForm;
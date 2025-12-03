import { useState } from 'react';
import { register } from '../services/api.jsx';
import { useNavigate, Link } from 'react-router-dom';
function RegisterForm() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [birthdate, setBirthdate] = useState('');
    const [birthtime, setBirthtime] = useState('');
    const [bornLocation, setBornLocation] = useState('');
    const [gender, setGender] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);              

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        // Vérifier que tous les champs sont remplis
        if (!email || !password || !birthdate || !birthtime || !bornLocation || !gender) {
            setError('Veuillez remplir tous les champs (email, mot de passe, date de naissance, heure de naissance, lieu de naissance et genre)');
            setLoading(false);
            return;
        }
        
        // Combiner la date et l'heure au format MySQL: "YYYY-MM-DD HH:mm:ss"
        const birthDateTime = `${birthdate} ${birthtime}:00`;
        
        console.log('Tentative d\'inscription avec:', { 
            email, 
            password: '***', 
            birthdate: birthDateTime,
            bornLocation,
            gender
        }); // Debug
        
        try {
            const result = await register(email, password, birthDateTime, bornLocation, gender);
            console.log('Inscription réussie:', result); // Debug
            navigate('/login');
        } catch (error) {
            console.error('Erreur lors de l\'inscription:', error); // Debug
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="register-form">
            <h2>Register</h2>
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
                <input
                    type='date'
                    placeholder='Date de naissance'
                    value={birthdate}
                    onChange={(e) => setBirthdate(e.target.value)}
                    required
                />
                <input
                    type='time'
                    placeholder='Heure de naissance'
                    value={birthtime}
                    onChange={(e) => setBirthtime(e.target.value)}
                    required
                    className="register-input-time"
                />
                <input
                    type='text'
                    placeholder='Lieu de naissance (ex: Limoges)'
                    value={bornLocation}
                    onChange={(e) => setBornLocation(e.target.value)}
                    required
                />
                <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    required
                    className="register-select-gender"
                >
                    <option value="">Sélectionnez votre genre</option>
                    <option value="homme">Homme</option>
                    <option value="femme">Femme</option>
                    <option value="autre">Autre</option>
                </select>
                <button type="submit" disabled={loading}>
                    {loading ? 'Loading...' : 'Register'}
                </button>
            </form>
            {error && <p className="error-text">{error}</p>}
            <p>Already have an account? <Link to="/login">Login</Link></p>
        </div>
    );
}

export default RegisterForm;
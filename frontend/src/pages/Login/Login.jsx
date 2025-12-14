import { useState } from 'react';
import './Login.css';
import { authUser } from '../../api/userApi';
import { useToast } from '../../hooks/useToast';

const Login = ({ onLogin, registerUser }) => {
    const [username, setUsername] = useState('');
    const toast = useToast();
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!username){           
            toast.alert('Please enter a username');
        }else{
            authUser(username).then((id)=>{
            onLogin({ username, id}); 
            registerUser({id, username});
        }).catch((err)=>{
            toast.alert(err.message);
            console.error(err);
        });
        }
        
    };

    return (
        <div className="login-container">
        <h2>Login</h2>
        <form className="login-form" onSubmit={handleSubmit}>
            <input
            type="text"
            value={username}
            placeholder="Username"
            onChange={(e) => setUsername(e.target.value)}
            />
            <button type="submit">Login</button>
        </form>
        </div>
    );
}
export default Login;

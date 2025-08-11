// src/pages/Login.js
import React, { useState, useContext } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
export default function Login(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const handle = async (e) => {
    e.preventDefault();
    try{
      const res = await api.post('/auth/login', { email, password });
      const token = res.data.access_token;
      login(token, { email });
      navigate('/exam');
    }catch(err){
      setMsg(err.response?.data?.msg || 'Login error');
    }
  }
  return (
    <div className="container">
      <h2>Login</h2>
      <form onSubmit={handle}>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" required />
        <button type="submit">Login</button>
      </form>
      <p>{msg}</p>
    </div>
  )
}

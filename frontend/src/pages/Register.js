// src/pages/Register.js
import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const nav = useNavigate();
  const handle = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', { name, email, password });
      setMsg('Registered successfully. Redirecting to login...');
      setTimeout(()=>nav('/'),1000);
    } catch (err) {
      setMsg(err.response?.data?.msg || err.response?.data?.detail || 'Error');
    }
  };
  return (
    <div className="container">
      <h2>Register</h2>
      <form onSubmit={handle}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Name" required />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" required />
        <button type="submit">Register</button>
      </form>
      <p>{msg}</p>
    </div>
  );
}

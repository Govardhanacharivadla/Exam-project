// src/pages/Result.js - displays score received from backend
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
export default function Result(){
  const { state } = useLocation();
  const navigate = useNavigate();
  if(!state) return <div>No result data</div>
  return (
    <div className="container">
      <h2>Result</h2>
      <p>Score: {state.score} / {state.total}</p>
      <button onClick={()=> navigate('/')}>Home</button>
    </div>
  )
}

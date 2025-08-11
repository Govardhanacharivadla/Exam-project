// src/App.js - routes and context provider
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Register from './pages/Register';
import Login from './pages/Login';
import Exam from './pages/Exam';
import Result from './pages/Result';
export default function App(){
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Login/>} />
          <Route path='/register' element={<Register/>} />
          <Route path='/exam' element={<Exam/>} />
          <Route path='/result' element={<Result/>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

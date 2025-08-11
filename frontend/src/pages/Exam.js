// src/pages/Exam.js - fetches questions, shows navigation & timer, submits answers
import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
export default function Exam(){
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(30*60); // 30 mins default
  const navigate = useNavigate();
  useEffect(()=>{
    const fetch = async () =>{
      try{
        const res = await api.get('/exam/questions?limit=5');
        setQuestions(res.data);
      }catch(err){
        console.error(err);
      }
    }
    fetch();
  },[]);
  useEffect(()=>{
    if(timeLeft <= 0){
      handleSubmit();
      return;
    }
    const id = setTimeout(()=> setTimeLeft(timeLeft-1), 1000);
    return ()=> clearTimeout(id);
  }, [timeLeft]);
  const select = (qid, idx) => {
    setAnswers(prev => ({ ...prev, [qid]: idx }));
  }
  const handleSubmit = async () =>{
    try{
      const res = await api.post('/exam/submit', { answers });
      navigate('/result', { state: res.data });
    }catch(err){
      console.error(err);
      alert('Submit error');
    }
  }
  if(!questions.length) return <div>Loading questions...</div>
  const q = questions[current];
  const minutes = Math.floor(timeLeft/60);
  const seconds = timeLeft % 60;
  return (
    <div className="exam-container">
      <div className="header">
        <h3>Exam</h3>
        <div className="timer">Time left: {minutes}:{seconds.toString().padStart(2,'0')}</div>
      </div>
      <div className="question">
        <p>{current+1}. {q.question}</p>
        <div className="options">
          {q.options.map((opt, idx)=> (
            <div key={idx}>
              <label>
                <input type="radio" name={`q_${q.id}`} checked={answers[q.id] === idx} onChange={()=>select(q.id, idx)} /> {opt}
              </label>
            </div>
          ))}
        </div>
      </div>
      <div className="controls">
        <button onClick={()=> setCurrent(Math.max(0, current-1))}>Previous</button>
        {current < questions.length -1 ? (
          <button onClick={()=> setCurrent(current+1)}>Next</button>
        ) : (
          <button onClick={handleSubmit}>Submit Exam</button>
        )}
      </div>
    </div>
  )
}

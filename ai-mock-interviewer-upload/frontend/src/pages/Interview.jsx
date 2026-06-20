import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getNextQuestion, submitAnswer, endSession } from '../lib/api.js';
import FeedbackCard from '../components/FeedbackCard.jsx';

const MAX_QUESTIONS = 5;

export default function Interview() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [phase, setPhase] = useState('loading'); // loading | answering | evaluating | feedback | ending
  const [qNum, setQNum] = useState(0);
  const [question, setQuestion] = useState('');
  const [questionId, setQuestionId] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [charCount, setCharCount] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const initialLoadStarted = useRef(false);

  useEffect(() => {
    if (initialLoadStarted.current) return;
    initialLoadStarted.current = true;
    loadNextQuestion();
  }, []);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(Boolean(SpeechRecognition));

    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  async function loadNextQuestion() {
    stopVoiceInput();
    setPhase('loading');
    setError('');
    setVoiceError('');
    setInterimTranscript('');
    setAnswer('');
    setCharCount(0);
    setFeedback(null);
    setQuestion('');
    setQuestionId('');

    try {
      const data = await getNextQuestion(sessionId);
      if (!data.question || !data.questionId) throw new Error('No question was returned by the server');
      setQuestion(data.question);
      setQuestionId(data.questionId);
      setQNum(data.questionNumber);
      setPhase('answering');
      setTimeout(() => textareaRef.current?.focus(), 100);
    } catch (err) {
      setError(err.message || 'Failed to load the next question');
      setPhase('error');
    }
  }

  async function handleSubmit() {
    if (!answer.trim() || answer.trim().length < 20) return;
    stopVoiceInput();
    setPhase('evaluating');
    setError('');
    setVoiceError('');

    try {
      const fb = await submitAnswer(sessionId, questionId, answer.trim());
      setFeedback(fb);
      setHistory(h => [...h, { qNum, question, answer: answer.trim(), feedback: fb }]);
      setPhase('feedback');
    } catch (err) {
      setError(err.message || 'Failed to evaluate your answer');
      setPhase('answering');
    }
  }

  async function handleNext() {
    if (qNum >= MAX_QUESTIONS) {
      handleEnd();
    } else {
      loadNextQuestion();
    }
  }

  async function handleEnd() {
    stopVoiceInput();
    setPhase('ending');
    setError('');
    setVoiceError('');

    try {
      await endSession(sessionId);
      navigate(`/results/${sessionId}`);
    } catch (err) {
      setError(err.message || 'Failed to end the session');
      setPhase(feedback ? 'feedback' : 'answering');
    }
  }

  function setAnswerText(nextAnswer) {
    setAnswer(nextAnswer);
    setCharCount(nextAnswer.length);
  }

  function appendTranscript(transcript) {
    const cleanTranscript = transcript.trim();
    if (!cleanTranscript) return;

    setAnswer(prev => {
      const next = prev.trim()
        ? `${prev}${prev.endsWith(' ') ? '' : ' '}${cleanTranscript}`
        : cleanTranscript;
      setCharCount(next.length);
      return next;
    });
  }

  function startVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setVoiceError('Voice input is not available in this browser. Try Chrome or Edge.');
      return;
    }

    if (phase !== 'answering') return;

    recognitionRef.current?.abort();
    setVoiceError('');
    setInterimTranscript('');

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
    };
    recognition.onerror = event => {
      setIsListening(false);
      setInterimTranscript('');
      setVoiceError(event.error === 'not-allowed'
        ? 'Microphone access was blocked. Allow microphone permission and try again.'
        : `Voice input stopped: ${event.error}`);
    };
    recognition.onresult = event => {
      let finalText = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalText += transcript;
        } else {
          interimText += transcript;
        }
      }

      if (finalText) appendTranscript(finalText);
      setInterimTranscript(interimText.trim());
    };

    recognitionRef.current = recognition;
    recognition.start();
  }

  function stopVoiceInput() {
    if (!recognitionRef.current) return;
    recognitionRef.current.stop();
    recognitionRef.current = null;
    setIsListening(false);
    setInterimTranscript('');
  }

  function toggleVoiceInput() {
    if (isListening) {
      stopVoiceInput();
    } else {
      startVoiceInput();
    }
  }

  const progress = (qNum / MAX_QUESTIONS) * 100;

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Header */}
      <header style={{
        padding: '14px 24px',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--bg-card)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            width: 28, height: 28, borderRadius: 8, background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: '#fff', fontFamily: 'var(--font-display)',
          }}>I</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14 }}>InterviewAI</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Question</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14 }}>
              {qNum} / {MAX_QUESTIONS}
            </span>
          </div>
          <button
            className="btn-ghost"
            style={{ fontSize: 12, padding: '6px 14px' }}
            onClick={handleEnd}
          >
            End session
          </button>
        </div>
      </header>

      {/* Progress bar */}
      <div style={{ height: 3, background: 'var(--border)' }}>
        <div style={{
          height: '100%', background: 'var(--accent)',
          width: `${progress}%`, transition: 'width 0.4s ease',
        }} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', maxWidth: 720, margin: '0 auto', width: '100%', padding: '40px 24px' }}>

        {/* Question */}
        <div className="fade-in" style={{
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px 28px',
          marginBottom: 28,
          minHeight: 100,
          display: 'flex', alignItems: 'flex-start', gap: 16,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'var(--accent-dim)', border: '1px solid rgba(124,106,247,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, marginTop: 2,
          }}>
            <span style={{ fontSize: 14 }}>🤖</span>
          </div>
          <div>
            {phase === 'loading' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-muted)', paddingTop: 6 }}>
                <span className="spinner" />
                <span style={{ fontSize: 14 }}>Preparing your question...</span>
              </div>
            ) : phase === 'error' ? (
              <div className="fade-in" style={{ color: 'var(--text-muted)', paddingTop: 2 }}>
                <p style={{ color: 'var(--red)', fontSize: 15, marginBottom: 10 }}>
                  {error}
                </p>
                <button className="btn-ghost" onClick={loadNextQuestion} style={{ padding: '8px 14px', fontSize: 13 }}>
                  Try again
                </button>
              </div>
            ) : (
              <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--text)' }} className="fade-in">
                {question}
              </p>
            )}
          </div>
        </div>

        {/* Answer area */}
        {error && phase !== 'error' && (
          <p className="fade-in" style={{ color: 'var(--red)', fontSize: 13, marginBottom: 16 }}>
            {error}
          </p>
        )}

        {((phase === 'answering' || phase === 'evaluating') && questionId) && (
          <div className="fade-in" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <label style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>Your answer</label>
              <span style={{ fontSize: 12, color: charCount < 20 ? 'var(--text-dim)' : 'var(--text-muted)' }}>
                {charCount} chars {charCount < 20 ? `(${20 - charCount} more to submit)` : ''}
              </span>
            </div>
            <textarea
              ref={textareaRef}
              rows={7}
              value={answer}
              onChange={e => setAnswerText(e.target.value)}
              placeholder="Type your answer here. Be specific — examples and reasoning score higher than generic statements."
              disabled={phase === 'evaluating'}
              onKeyDown={e => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit();
              }}
            />
            {(voiceError || interimTranscript || isListening) && (
              <div className="fade-in" style={{
                marginTop: 10,
                minHeight: 20,
                fontSize: 12,
                color: voiceError ? 'var(--red)' : 'var(--text-muted)',
              }}>
                {voiceError || (interimTranscript ? `Listening: ${interimTranscript}` : 'Listening...')}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>⌘ + Enter to submit</span>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <button
                  className="btn-ghost"
                  onClick={toggleVoiceInput}
                  disabled={!speechSupported || phase === 'evaluating'}
                  title={speechSupported ? 'Dictate answer' : 'Voice input is not available in this browser'}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '11px 16px',
                    color: isListening ? 'var(--red)' : 'var(--text-muted)',
                    borderColor: isListening ? 'rgba(245,101,101,0.45)' : 'var(--border)',
                    background: isListening ? 'var(--red-dim)' : 'transparent',
                  }}
                >
                  <span aria-hidden="true" style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: isListening ? 'var(--red)' : 'var(--text-dim)',
                    boxShadow: isListening ? '0 0 0 4px var(--red-dim)' : 'none',
                    flexShrink: 0,
                  }} />
                  {isListening ? 'Stop voice' : 'Voice answer'}
                </button>
                <button
                  className="btn-primary"
                  onClick={handleSubmit}
                  disabled={answer.trim().length < 20 || phase === 'evaluating'}
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  {phase === 'evaluating' ? (
                    <><span className="spinner" style={{ borderTopColor: '#fff' }} /> Evaluating...</>
                  ) : 'Submit answer →'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Feedback */}
        {phase === 'feedback' && feedback && (
          <div className="fade-in">
            <FeedbackCard feedback={feedback} answer={answer} />
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              {qNum < MAX_QUESTIONS ? (
                <button className="btn-primary" onClick={handleNext} style={{ padding: '12px 28px' }}>
                  Next question →
                </button>
              ) : (
                <button className="btn-primary" onClick={handleEnd} style={{ padding: '12px 28px', background: 'var(--green)' }}>
                  See full results →
                </button>
              )}
              <button className="btn-ghost" onClick={handleEnd}>End session</button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

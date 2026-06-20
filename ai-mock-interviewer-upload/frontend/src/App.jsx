import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Setup from './pages/Setup.jsx';
import Interview from './pages/Interview.jsx';
import Results from './pages/Results.jsx';
import History from './pages/History.jsx';
import Nav from './components/Nav.jsx';

export default function App() {
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/interview/:sessionId" element={<Interview />} />
        <Route path="/results/:sessionId" element={<Results />} />
        <Route path="/history" element={<History />} />
      </Routes>
    </>
  );
}

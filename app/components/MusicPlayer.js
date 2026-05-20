'use client';
import { useState, useEffect, useRef } from 'react';

const playlist = [
  { title: '2K - COME OVER (REMIX)', src: '/music1.mp3' },
  { title: '2K - Amazing life 2024', src: '/music2.mp3' },
  { title: 'PUN - รักให้เธอได้รู้ (Proof.)', src: '/music3.mp3' },
];

const btnStyle = {
  background: 'rgba(245,230,200,0.1)', border: 'none',
  color: '#f5e6c8', borderRadius: '50%', width: 32, height: 32,
  cursor: 'pointer', fontSize: 14, display: 'flex',
  alignItems: 'center', justifyContent: 'center',
};

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;
    const tryPlay = () => {
      audio.play().then(() => setPlaying(true)).catch(() => {});
      document.removeEventListener('click', tryPlay);
    };
    document.addEventListener('click', tryPlay);
    return () => document.removeEventListener('click', tryPlay);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    audio.src = playlist[current].src;
    if (playing) audio.play();
  }, [current]);

  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (playing) { audio.pause(); setPlaying(false); }
    else { audio.play(); setPlaying(true); }
  };

  const prev = () => setCurrent(c => (c - 1 + playlist.length) % playlist.length);
  const next = () => setCurrent(c => (c + 1) % playlist.length);

  return (
    <>
      <audio ref={audioRef} onEnded={next} />
      <div style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
        background: 'rgba(26,18,9,0.92)', backdropFilter: 'blur(12px)',
        borderRadius: 20, padding: '12px 18px', display: 'flex',
        alignItems: 'center', gap: 12, boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        border: '1px solid rgba(245,230,200,0.1)', minWidth: 280,
      }}>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <p style={{ color: '#c9b89a', fontSize: 11, margin: 0 }}>กำลังเล่น</p>
          <p style={{
            color: '#f5e6c8', fontSize: 13, fontFamily: 'Georgia, serif', margin: 0,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120,
          }}>{playlist[current].title}</p>
        </div>
        <button onClick={prev} style={btnStyle}>⏮</button>
        <button onClick={togglePlay} style={{ ...btnStyle, background: '#e8834a', width: 36, height: 36, fontSize: 16 }}>
          {playing ? '⏸' : '▶'}
        </button>
        <button onClick={next} style={btnStyle}>⏭</button>
        <input type="range" min="0" max="1" step="0.05" value={volume}
          onChange={e => setVolume(Number(e.target.value))}
          style={{ width: 60, accentColor: '#e8834a', cursor: 'pointer' }} />
      </div>
    </>
  );
}
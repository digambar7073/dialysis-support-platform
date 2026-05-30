import { useState, useEffect, useRef } from 'react';
import { getChatHistory } from '../services/api';

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const ws = useRef(null);
  const roomId = 'support-room-1'; // In production, derive from user/session
  const senderId = 1; // In production, get from JWT decoded user

  useEffect(() => {
    getChatHistory(roomId).then(({ data }) => setMessages(data));
    ws.current = new WebSocket(`ws://localhost:8000/api/chat/ws/${roomId}`);
    ws.current.onmessage = (e) => {
      setMessages((prev) => [...prev, JSON.parse(e.data)]);
    };
    return () => ws.current?.close();
  }, []);

  const send = () => {
    if (!input.trim()) return;
    ws.current.send(JSON.stringify({ sender_id: senderId, content: input }));
    setInput('');
  };

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: 20 }}>
      <h2>Chat with Nurse</h2>
      <div style={{ border: '1px solid #ccc', height: 400, overflowY: 'auto', padding: 10, marginBottom: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <strong>User {m.sender_id}:</strong> {m.content}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Describe your dialysis machine issue..."
          style={{ flex: 1, padding: 8 }} />
        <button onClick={send}>Send</button>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Kuliah');
  const [servedFrom, setServedFrom] = useState('Memuat...');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTodos = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/index.php');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memuat data');
      setTodos(json.data || []);
      setServedFrom(json.served_from || 'Unknown');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await fetch('/api/index.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menambah');
      setTitle('');
      setServedFrom(json.served_from || servedFrom);
      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await fetch(`/api/index.php?id=${id}`, { method: 'PATCH' });
      const json = await res.json();
      setServedFrom(json.served_from || servedFrom);
      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/index.php?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      setServedFrom(json.served_from || servedFrom);
      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '32px auto', padding: '0 16px' }}>
      <div style={{
        background: '#0f172a', color: '#fff', padding: '20px 24px',
        borderRadius: 12, marginBottom: 20, display: 'flex',
        justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>CloudTask To-Do</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94a3b8' }}>
            React Frontend + PHP Backend (Mode Tanpa Database)
          </p>
        </div>
        <div style={{
          background: '#1e293b', border: '1px solid #38bdf8', color: '#38bdf8',
          padding: '6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600
        }}>
          Served from: {servedFrom}
        </div>
      </div>

      <form onSubmit={handleAdd} style={{
        background: '#fff', padding: 16, borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', gap: 8, marginBottom: 16
      }}>
        <input
          type="text"
          placeholder="Tulis tugas baru..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ flex: 1, padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}
        >
          <option value="Kuliah">Kuliah</option>
          <option value="Cloud">Cloud</option>
          <option value="Pribadi">Pribadi</option>
        </select>
        <button type="submit" style={{
          background: '#2563eb', color: '#fff', border: 'none',
          padding: '10px 18px', borderRadius: 8, fontWeight: 600, cursor: 'pointer'
        }}>
          Tambah
        </button>
      </form>

      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
          <strong>Daftar Tugas ({todos.length})</strong>
          <button onClick={fetchTodos} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer' }}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>Memuat tugas...</p>
        ) : todos.length === 0 ? (
          <p style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>Belum ada tugas.</p>
        ) : (
          todos.map((item) => (
            <div key={item.id} style={{
              padding: '12px 16px', borderBottom: '1px solid #f1f5f9',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="checkbox"
                  checked={Boolean(item.is_done)}
                  onChange={() => handleToggle(item.id)}
                  style={{ width: 18, height: 18, cursor: 'pointer' }}
                />
                <div>
                  <div style={{
                    textDecoration: item.is_done ? 'line-through' : 'none',
                    color: item.is_done ? '#94a3b8' : '#0f172a',
                    fontWeight: 500
                  }}>
                    {item.title}
                  </div>
                  <span style={{ fontSize: 11, background: '#e2e8f0', padding: '2px 8px', borderRadius: 99 }}>
                    {item.category}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(item.id)}
                style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}
              >
                Hapus
              </button>
            </div>
          ))
        )}
      </div>

      <footer style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: '#64748b' }}>
        Node aktif: <strong>{servedFrom}</strong>
      </footer>
    </div>
  );
}
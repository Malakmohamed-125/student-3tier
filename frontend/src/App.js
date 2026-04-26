import { useState, useEffect } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const emptyForm = { name: '', student_id: '', class: '' };

function App() {
  const [students, setStudents]   = useState([]);
  const [form, setForm]           = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(true);

  useEffect(() => { fetchStudents(); }, []);

  const fetchStudents = async () => {
    try {
      const res  = await fetch(`${API_URL}/students`);
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      setError('Cannot connect to backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async () => {
    if (!form.name || !form.student_id || !form.class) {
      setError('Please fill in all fields.');
      return;
    }
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId
      ? `${API_URL}/students/${editingId}`
      : `${API_URL}/students`;
    const res  = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    if (editingId) {
      setStudents(students.map(s => s.id === editingId ? data : s));
      setEditingId(null);
    } else {
      setStudents([...students, data]);
    }
    setForm(emptyForm);
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({ name: student.name, student_id: student.student_id, class: student.class });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    await fetch(`${API_URL}/students/${id}`, { method: 'DELETE' });
    setStudents(students.filter(s => s.id !== id));
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  };

  const s = {
    page:       { minHeight: '100vh', background: '#f0f2ff', padding: '40px 20px' },
    wrap:       { maxWidth: '750px', margin: '0 auto', fontFamily: 'sans-serif' },
    h1:         { fontSize: '28px', color: '#1e1b4b', marginBottom: '4px' },
    sub:        { color: '#6b7280', fontSize: '14px', marginBottom: '28px' },
    card:       { background: '#fff', borderRadius: '14px', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
    cardTitle:  { fontWeight: '600', fontSize: '16px', marginBottom: '18px', color: '#1e1b4b' },
    grid:       { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' },
    label:      { fontSize: '13px', color: '#555', marginBottom: '5px', display: 'block', fontWeight: '500' },
    input:      { width: '100%', padding: '10px 13px', borderRadius: '8px', border: '1.5px solid #e5e7eb', fontSize: '15px', boxSizing: 'border-box' },
    btnRow:     { display: 'flex', gap: '10px', marginTop: '18px' },
    btnPrimary: { padding: '10px 24px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '500' },
    btnCancel:  { padding: '10px 18px', background: '#f3f4f6', color: '#444', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' },
    error:      { color: '#dc2626', fontSize: '13px', marginTop: '10px' },
    table:      { width: '100%', borderCollapse: 'collapse' },
    th:         { textAlign: 'left', padding: '11px 14px', fontSize: '12px', color: '#9ca3af', borderBottom: '2px solid #f3f4f6', fontWeight: '600', textTransform: 'uppercase' },
    td:         { padding: '13px 14px', fontSize: '14px', borderBottom: '1px solid #f9fafb', color: '#111827' },
    badge:      { background: '#ede9fe', color: '#5b21b6', padding: '4px 11px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' },
    classBadge: { background: '#ecfdf5', color: '#065f46', padding: '4px 11px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' },
    btnEdit:    { background: 'none', border: '1.5px solid #6366f1', color: '#6366f1', borderRadius: '7px', padding: '5px 13px', cursor: 'pointer', fontSize: '13px', marginRight: '7px' },
    btnDel:     { background: 'none', border: '1.5px solid #ef4444', color: '#ef4444', borderRadius: '7px', padding: '5px 13px', cursor: 'pointer', fontSize: '13px' },
    empty:      { color: '#9ca3af', textAlign: 'center', padding: '30px', fontSize: '15px' },
  };

  return (
    <div style={s.page}>
      <div style={s.wrap}>
        <h1 style={s.h1}>🎓 Student Records System</h1>
        <p style={s.sub}>3-Tier Web App · React + Node.js + PostgreSQL · Supabase + Railway + Vercel</p>

        <div style={s.card}>
          <div style={s.cardTitle}>{editingId ? '✏️ Edit Student' : '➕ Add New Student'}</div>
          <div style={s.grid}>
            <div>
              <label style={s.label}>Full Name</label>
              <input style={s.input} name="name" value={form.name}
                onChange={handleChange} placeholder="e.g. Malak Mohamed" />
            </div>
            <div>
              <label style={s.label}>Student ID</label>
              <input style={s.input} name="student_id" type="number"
                value={form.student_id} onChange={handleChange} placeholder="e.g. 1005" />
            </div>
            <div>
              <label style={s.label}>Class</label>
              <input style={s.input} name="class" value={form.class}
                onChange={handleChange} placeholder="e.g. ICT A" />
            </div>
          </div>
          {error && <div style={s.error}>⚠ {error}</div>}
          <div style={s.btnRow}>
            <button style={s.btnPrimary} onClick={handleSubmit}>
              {editingId ? '✔ Update Student' : '+ Add Student'}
            </button>
            {editingId && <button style={s.btnCancel} onClick={handleCancel}>Cancel</button>}
          </div>
        </div>

        <div style={s.card}>
          <div style={s.cardTitle}>📋 All Students ({students.length})</div>
          {loading ? <p style={s.empty}>⏳ Loading...</p>
            : students.length === 0 ? <p style={s.empty}>No students yet. Add one above!</p>
            : (
              <table style={s.table}>
                <thead>
                  <tr>
                    <th style={s.th}>#</th>
                    <th style={s.th}>Name</th>
                    <th style={s.th}>Student ID</th>
                    <th style={s.th}>Class</th>
                    <th style={s.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, index) => (
                    <tr key={student.id}>
                      <td style={{ ...s.td, color: '#d1d5db' }}>{index + 1}</td>
                      <td style={s.td}><strong>{student.name}</strong></td>
                      <td style={s.td}><span style={s.badge}>{student.student_id}</span></td>
                      <td style={s.td}><span style={s.classBadge}>{student.class}</span></td>
                      <td style={s.td}>
                        <button style={s.btnEdit} onClick={() => handleEdit(student)}>Edit</button>
                        <button style={s.btnDel} onClick={() => handleDelete(student.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
      </div>
    </div>
  );
}

export default App;
import React from "react";
import { useEffect, useState } from "react";
import {
  getEmigrants,
  addEmigrant,
  deleteEmigrant,
  updateEmigrant,
} from "./services/emigrantsService";

const emptyForm = {
  year: "",
  single: "",
  married: "",
  widower: "",
  separated: "",
  divorced: "",
  notReported: "",
};

export default function App() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  async function refresh() {
    setLoading(true);
    setErr("");
    try {
      const data = await getEmigrants();
      setRows(data);
    } catch (e) {
      setErr(e?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function onChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function toNumbers(obj) {
    return {
      year: Number(obj.year),
      single: Number(obj.single),
      married: Number(obj.married),
      widower: Number(obj.widower),
      separated: Number(obj.separated),
      divorced: Number(obj.divorced),
      notReported: Number(obj.notReported),
    };
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");

    if (!form.year) return setErr("Year is required.");

    const payload = toNumbers(form);

    try {
      if (editingId) {
        await updateEmigrant(editingId, payload);
      } else {
        await addEmigrant(payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      await refresh();
    } catch (e2) {
      setErr(e2?.message || "Save failed");
    }
  }

  async function onEdit(row) {
    setEditingId(row.id);
    setForm({
      year: row.year ?? "",
      single: row.single ?? "",
      married: row.married ?? "",
      widower: row.widower ?? "",
      separated: row.separated ?? "",
      divorced: row.divorced ?? "",
      notReported: row.notReported ?? "",
    });
  }

  async function onDelete(id) {
    setErr("");
    try {
      await deleteEmigrant(id);
      await refresh();
    } catch (e) {
      setErr(e?.message || "Delete failed");
    }
  }

  return (
    <div style={{ maxWidth: 1000, margin: "40px auto", padding: 16 }}>
      <h1>Filipino Emigrants (Firestore CRUD)</h1>

      {err && (
        <p style={{ background: "#ffe5e5", padding: 10, borderRadius: 8 }}>
          {err}
        </p>
      )}

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input name="year" placeholder="year" value={form.year} onChange={onChange} />
          <input name="single" placeholder="single" value={form.single} onChange={onChange} />
          <input name="married" placeholder="married" value={form.married} onChange={onChange} />
          <input name="widower" placeholder="widower" value={form.widower} onChange={onChange} />
          <input name="separated" placeholder="separated" value={form.separated} onChange={onChange} />
          <input name="divorced" placeholder="divorced" value={form.divorced} onChange={onChange} />
          <input
            name="notReported"
            placeholder="notReported"
            value={form.notReported}
            onChange={onChange}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit">
            {editingId ? "Update Record" : "Add Record"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel Edit
            </button>
          )}
          <button type="button" onClick={refresh}>
            Refresh
          </button>
        </div>
      </form>

      <hr style={{ margin: "24px 0" }} />

      {loading ? (
        <p>Loading…</p>
      ) : (
        <table width="100%" cellPadding="8" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
              <th>Year</th>
              <th>Single</th>
              <th>Married</th>
              <th>Widower</th>
              <th>Separated</th>
              <th>Divorced</th>
              <th>Not Reported</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} style={{ borderBottom: "1px solid #eee" }}>
                <td>{r.year}</td>
                <td>{r.single}</td>
                <td>{r.married}</td>
                <td>{r.widower}</td>
                <td>{r.separated}</td>
                <td>{r.divorced}</td>
                <td>{r.notReported}</td>
                <td style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onEdit(r)}>Edit</button>
                  <button onClick={() => onDelete(r.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

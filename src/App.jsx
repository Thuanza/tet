import { useEffect, useState } from "react";

const KEY = "tet-diem-v1";
const uid = () => Math.random().toString(36).slice(2, 9);
const RANK = ["Nhất", "Nhì", "Ba", "Tư", "Năm", "Sáu"];
// Điểm mặc định theo số người chơi (nhất → cuối). Sửa được khi tạo phòng.
const DEFAULT_PTS = {
  2: [2, -2],
  3: [4, 0, -4],
  4: [4, 2, -2, -4],
  5: [4, 2, 0, -2, -4],
  6: [6, 4, 2, -2, -4, -6],
};
const TILE = ["#B3201F", "#D9822B", "#2F6B4F", "#7A2E5C", "#1F5A8A"];
const fmt = (v) => (v > 0 ? `+${v}` : `${v}`);

function totals(room) {
  const t = {};
  room.players.forEach((p) => (t[p.id] = 0));
  room.rounds.forEach((rd) => rd.ranking.forEach((pid, i) => (t[pid] += room.points[i])));
  return t;
}

export default function App() {
  const [rooms, setRooms] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  });
  const [openId, setOpenId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [nav, setNav] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(rooms)); } catch { /* bỏ qua */ }
  }, [rooms]);

  const room = rooms.find((r) => r.id === openId);
  const update = (id, fn) => setRooms((rs) => rs.map((r) => (r.id === id ? fn(r) : r)));
  const go = (id) => { setOpenId(id); setNav(false); };

  const createRoom = (data) => {
    const r = { id: uid(), ...data, rounds: [] };
    setRooms((rs) => [...rs, r]);
    setCreating(false);
    setOpenId(r.id);
  };
  const deleteRoom = (id) => {
    if (!confirm("Xoá phòng này và toàn bộ điểm?")) return;
    setRooms((rs) => rs.filter((r) => r.id !== id));
    setOpenId(null);
  };

  return (
    <div className="app">
      <aside className={`side ${nav ? "open" : ""}`}>
        <div className="brand">🌸 Bài Tết</div>
        <button className={`navitem ${!room ? "on" : ""}`} onClick={() => go(null)}>Tất cả phòng</button>
        <div className="sidehead">Phòng đang chơi</div>
        {rooms.length === 0 && <p className="muted">Chưa có phòng nào.</p>}
        {rooms.map((r) => (
          <button key={r.id} className={`navitem ${r.id === openId ? "on" : ""}`} onClick={() => go(r.id)}>
            {r.name}
          </button>
        ))}
      </aside>
      {nav && <div className="scrim" onClick={() => setNav(false)} />}

      <div className="main">
        <header className="top">
          <button className="burger" aria-label="Mở menu" onClick={() => setNav(true)}>☰</button>
          <h1>{room ? room.name : "Ghi điểm chơi bài"}</h1>
          <button className="btn gold" onClick={() => setCreating(true)}>+ Tạo phòng</button>
        </header>

        <main className="content">
          {room ? (
            <RoomView room={room} update={update} onBack={() => go(null)} onDelete={() => deleteRoom(room.id)} />
          ) : rooms.length === 0 ? (
            <div className="empty">
              <p>Chưa có phòng nào. Tạo phòng đầu tiên để bắt đầu ghi điểm.</p>
              <button className="btn gold" onClick={() => setCreating(true)}>+ Tạo phòng</button>
            </div>
          ) : (
            <div className="grid">
              {rooms.map((r, i) => {
                const t = totals(r);
                const lead = [...r.players].sort((a, b) => t[b.id] - t[a.id])[0];
                return (
                  <button key={r.id} className="tile" style={{ background: TILE[i % TILE.length] }} onClick={() => go(r.id)}>
                    <span className="tname">{r.name}</span>
                    <span className="tmeta">{r.players.length} người · {r.rounds.length} ván</span>
                    {r.rounds.length > 0 && <span className="tlead">Dẫn đầu: {lead.name} ({fmt(t[lead.id])})</span>}
                  </button>
                );
              })}
            </div>
          )}
        </main>

        <footer className="foot">Design by thuantm</footer>
      </div>

      {creating && <CreateModal onClose={() => setCreating(false)} onCreate={createRoom} />}
    </div>
  );
}

function CreateModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [n, setN] = useState(4);
  const [names, setNames] = useState(["", "", "", "", "", ""]);
  const [pts, setPts] = useState(DEFAULT_PTS[4]);

  const pickN = (k) => { setN(k); setPts(DEFAULT_PTS[k]); };
  const setPt = (i, v) => setPts((p) => p.map((x, j) => (j === i ? v : x)));

  const submit = (e) => {
    e.preventDefault();
    onCreate({
      name: name.trim() || "Phòng mới",
      players: Array.from({ length: n }, (_, i) => ({ id: uid(), name: names[i].trim() || `Người ${i + 1}` })),
      points: pts.map((x) => Number(x) || 0),
    });
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Tạo phòng mới</h2>
        <label>Tên phòng
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Mùng 1 nhà ngoại" />
        </label>

        <div className="field">Số người chơi
          <div className="seg">
            {[2, 3, 4, 5, 6].map((k) => (
              <button type="button" key={k} className={k === n ? "on" : ""} onClick={() => pickN(k)}>{k}</button>
            ))}
          </div>
        </div>

        <div className="field">Người tham gia và điểm mỗi hạng
          {Array.from({ length: n }, (_, i) => (
            <div className="row" key={i}>
              <span className="rk">{RANK[i]}</span>
              <input value={names[i]} placeholder={`Người ${i + 1}`}
                onChange={(e) => setNames((a) => a.map((x, j) => (j === i ? e.target.value : x)))} />
              <input className="num" type="number" value={pts[i]} onChange={(e) => setPt(i, e.target.value)} aria-label={`Điểm hạng ${RANK[i]}`} />
            </div>
          ))}
          <p className="muted">Cột tên chỉ là danh sách người chơi. Hạng của từng ván sẽ chọn sau khi ván kết thúc.</p>
        </div>

        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Huỷ</button>
          <button className="btn red">Tạo phòng</button>
        </div>
      </form>
    </div>
  );
}

function RoomView({ room, update, onBack, onDelete }) {
  const n = room.players.length;
  const [pick, setPick] = useState(Array(n).fill(""));
  const t = totals(room);
  const sorted = [...room.players].sort((a, b) => t[b.id] - t[a.id]);
  const ready = pick.every(Boolean);
  const nameOf = (id) => room.players.find((p) => p.id === id)?.name ?? "?";

  const addRound = () => {
    update(room.id, (r) => ({ ...r, rounds: [...r.rounds, { id: uid(), ranking: pick }] }));
    setPick(Array(n).fill(""));
  };
  const delRound = (rid) => update(room.id, (r) => ({ ...r, rounds: r.rounds.filter((x) => x.id !== rid) }));

  return (
    <div className="room">
      <div className="roombar">
        <button className="btn ghost" onClick={onBack}>← Tất cả phòng</button>
        <button className="btn ghost danger" onClick={onDelete}>Xoá phòng</button>
      </div>

      <section className="board">
        {sorted.map((p, i) => (
          <div key={p.id} className={`score ${i === 0 && room.rounds.length ? "lead" : ""}`}>
            <span className="sname">{p.name}</span>
            <span className={`sval ${t[p.id] > 0 ? "pos" : t[p.id] < 0 ? "neg" : ""}`}>{fmt(t[p.id])}</span>
          </div>
        ))}
      </section>

      <section className="panel">
        <h2>Ván tiếp theo</h2>
        <p className="muted">Chọn ai về hạng nào. Mỗi người chỉ được chọn một lần.</p>
        {room.points.map((pt, i) => (
          <div className="row" key={i}>
            <span className="rk">{RANK[i]} <b className={pt >= 0 ? "pos" : "neg"}>{fmt(pt)}</b></span>
            <select value={pick[i]} onChange={(e) => setPick((a) => a.map((x, j) => (j === i ? e.target.value : x)))}>
              <option value="">Chọn người</option>
              {room.players
                .filter((p) => p.id === pick[i] || !pick.includes(p.id))
                .map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        ))}
        <button className="btn red wide" disabled={!ready} onClick={addRound}>Lưu ván</button>
      </section>

      <section className="panel">
        <h2>Các ván đã chơi ({room.rounds.length})</h2>
        {room.rounds.length === 0 && <p className="muted">Chưa có ván nào.</p>}
        {[...room.rounds].reverse().map((rd, idx) => (
          <div className="round" key={rd.id}>
            <b>Ván {room.rounds.length - idx}</b>
            <div className="chips">
              {rd.ranking.map((pid, i) => (
                <span key={i} className="chip">
                  {RANK[i]}: {nameOf(pid)} <b className={room.points[i] >= 0 ? "pos" : "neg"}>{fmt(room.points[i])}</b>
                </span>
              ))}
            </div>
            <button className="x" aria-label="Xoá ván" onClick={() => confirm("Xoá ván này?") && delRound(rd.id)}>✕</button>
          </div>
        ))}
      </section>
    </div>
  );
}

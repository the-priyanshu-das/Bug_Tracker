import { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles/style.css";
 
const API = "http://localhost:5000/api/bugs";
 
// ── Skeleton card ───────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-line long" />
      <div className="skeleton-line short" />
      <div className="skeleton-actions">
        <div className="skeleton-btn" />
        <div className="skeleton-btn" />
      </div>
    </div>
  );
}
 
// ── Priority badge ──────────────────────────────────────────────
function PriorityBadge({ priority }) {
  return (
    <span className={`priority-badge priority-${priority?.toLowerCase()}`}>
      {priority}
    </span>
  );
}
 
// ── Bug card ────────────────────────────────────────────────────
function BugCard({ bug, index, onEdit, onDelete }) {
  return (
    <Draggable key={bug._id} draggableId={bug._id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bug-card ${snapshot.isDragging ? "dragging" : ""}`}
          style={{ ...provided.draggableProps.style }}
        >
          <div className="bug-drag-handle">
            <span className="drag-dots">⠿</span>
          </div>
          <div className="bug-body">
            <p className="bug-title">{bug.title}</p>
            <PriorityBadge priority={bug.priority} />
          </div>
          <div className="bug-actions">
            <button className="btn-icon btn-edit" onClick={() => onEdit(bug)} title="Edit">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button className="btn-icon btn-delete" onClick={() => onDelete(bug._id)} title="Delete">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
              </svg>
            </button>
          </div>
        </div>
      )}
    </Draggable>
  );
}
 
// ── Column meta ─────────────────────────────────────────────────
const COLUMN_META = {
  open:     { label: "Open",        icon: "◎", accent: "#4f8ef7" },
  progress: { label: "In Progress", icon: "◑", accent: "#f7a94f" },
  done:     { label: "Done",        icon: "●", accent: "#4fcf70" },
};
 
const STATUSES = ["open", "progress", "done"];
 
// ── Column ──────────────────────────────────────────────────────
function Column({ status, bugs, loading, onEdit, onDelete, isActive }) {
  const meta    = COLUMN_META[status];
  const colBugs = bugs.filter(b => b.status === status);
 
  return (
    <Droppable droppableId={status}>
      {(provided, snapshot) => (
        <div
          className={`column ${snapshot.isDraggingOver ? "drag-over" : ""} ${isActive ? "col-active" : ""}`}
          style={{ "--col-accent": meta.accent }}
        >
          <div className="column-header">
            <span className="col-icon" style={{ color: meta.accent }}>{meta.icon}</span>
            <h3 className="col-title">{meta.label}</h3>
            <span className="col-count">{colBugs.length}</span>
          </div>
 
          <div
            className="column-body"
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {loading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : colBugs.length === 0 ? (
              <div className="empty-state"><span>Drop here</span></div>
            ) : (
              colBugs.map((bug, index) => (
                <BugCard
                  key={bug._id}
                  bug={bug}
                  index={index}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            )}
            {provided.placeholder}
          </div>
        </div>
      )}
    </Droppable>
  );
}
 
// ── Main App ────────────────────────────────────────────────────
function App() {
  const [bugs, setBugs]           = useState([]);
  const [title, setTitle]         = useState("");
  const [priority, setPriority]   = useState("Low");
  const [loading, setLoading]     = useState(false);
  const [activeTab, setActiveTab] = useState("open");
  const [isFormOpen, setIsFormOpen] = useState(false);
 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editBug, setEditBug]         = useState(null);
  const [editTitle, setEditTitle]     = useState("");
 
  // Fetch
  const fetchBugs = async () => {
    try {
      setLoading(true);
      const res  = await fetch(API);
      const data = await res.json();
      setBugs(Array.isArray(data) ? data : []);
    } catch {
      setBugs([]);
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => { fetchBugs(); }, []);
 
  // Add
  const addBug = async () => {
    if (!title.trim()) return;
    try {
      await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, priority }),
      });
      setTitle("");
      setIsFormOpen(false);
      await fetchBugs();
      toast.success("Bug added");
    } catch {
      toast.error("Add failed");
    }
  };
 
  const handleKeyDown = (e) => { if (e.key === "Enter") addBug(); };
 
  // Delete
  const deleteBug = async (id) => {
    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      await fetchBugs();
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    }
  };
 
  // Edit
  const openEditModal = (bug) => {
    setEditBug(bug);
    setEditTitle(bug.title);
    setIsModalOpen(true);
  };
 
  const saveEdit = async () => {
    try {
      await fetch(`${API}/${editBug._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle }),
      });
      setIsModalOpen(false);
      await fetchBugs();
      toast.success("Updated");
    } catch {
      toast.error("Update failed");
    }
  };
 
  // Drag
  const onDragEnd = async (result) => {
    if (!result.destination) return;
    try {
      await fetch(`${API}/${result.draggableId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: result.destination.droppableId }),
      });
      await fetchBugs();
    } catch {
      toast.error("Move failed");
    }
  };
 
  const safeBugs = Array.isArray(bugs) ? bugs : [];
 
  return (
    <div className="app">
 
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-icon">🐞</span>
          <div>
            <h1 className="brand-title">BugTracker</h1>
            <p className="brand-sub">Track · Prioritise · Ship</p>
          </div>
        </div>
 
        {/* Desktop inline form */}
        <div className="add-form desktop-form">
          <input
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe a bug…"
          />
          <select
            className="select-field"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <button className="btn-add" onClick={addBug}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add Bug
          </button>
        </div>
 
        {/* Mobile trigger */}
        <button className="btn-add mobile-add-btn" onClick={() => setIsFormOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New
        </button>
      </header>
 
      {/* ── Mobile Tab Bar ── */}
      <nav className="tab-bar">
        {STATUSES.map(s => {
          const meta  = COLUMN_META[s];
          const count = safeBugs.filter(b => b.status === s).length;
          return (
            <button
              key={s}
              className={`tab-btn ${activeTab === s ? "tab-active" : ""}`}
              style={{ "--col-accent": meta.accent }}
              onClick={() => setActiveTab(s)}
            >
              <span className="tab-icon">{meta.icon}</span>
              <span className="tab-label">{meta.label}</span>
              <span className="tab-pill">{count}</span>
            </button>
          );
        })}
      </nav>
 
      {/* ── Board ── */}
      <main className="board-wrapper">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="board">
            {STATUSES.map(status => (
              <Column
                key={status}
                status={status}
                bugs={safeBugs}
                loading={loading}
                onEdit={openEditModal}
                onDelete={deleteBug}
                isActive={activeTab === status}
              />
            ))}
          </div>
        </DragDropContext>
      </main>
 
      {/* ── Mobile bottom drawer (New Bug form) ── */}
      {isFormOpen && (
        <div className="drawer-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="drawer" onClick={e => e.stopPropagation()}>
            <div className="drawer-handle" />
            <h2 className="modal-title">New Bug</h2>
            <input
              className="input-field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe the bug…"
              autoFocus
            />
            <select
              className="select-field full-width"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setIsFormOpen(false)}>Cancel</button>
              <button className="btn-save" onClick={addBug}>Add Bug</button>
            </div>
          </div>
        </div>
      )}
 
      {/* ── Edit Modal ── */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Edit Bug</h2>
            <input
              className="input-field"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && saveEdit()}
              autoFocus
            />
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn-save" onClick={saveEdit}>Save changes</button>
            </div>
          </div>
        </div>
      )}
 
      <ToastContainer
        position="bottom-right"
        theme="dark"
        toastStyle={{
          background: "#1a1a2e",
          border: "1px solid #2a2a3e",
          borderRadius: "10px",
        }}
      />
    </div>
  );
}
 
export default App;
 
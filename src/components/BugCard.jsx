function BugCard({ bug, moveBug, deleteBug }) {
  return (
    <div className="bug">
      <b>{bug.title}</b>
      <p>Priority: {bug.priority}</p>

      <button onClick={() => moveBug(bug._id, bug.status)}>
        Next
      </button>

      <button onClick={() => deleteBug(bug._id)}>
        Delete
      </button>
    </div>
  );
}

export default BugCard;
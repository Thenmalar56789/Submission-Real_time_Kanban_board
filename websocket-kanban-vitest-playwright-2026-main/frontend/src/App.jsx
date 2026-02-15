import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:4001");

const columns = ["todo", "inprogress", "done"];

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    socket.on("tasks", (data) => setTasks(data));
    return () => socket.off("tasks");
  }, []);

  // CREATE
  const createTask = () => {
    if (!title) return;

    socket.emit("createTask", {
      id: Date.now(),
      title,
      status: "todo",
    });

    setTitle("");
  };

  // DELETE
  const deleteTask = (id) => {
    socket.emit("deleteTask", id);
  };

  // MOVE
  const moveTask = (id, status) => {
    socket.emit("moveTask", { id, status });
  };

  // UPDATE
  const updateTask = (id) => {
    const newTitle = prompt("Enter new title:");
    if (!newTitle) return;
    socket.emit("updateTask", { id, title: newTitle });
  };

  // 📊 Progress calculation
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const progress = tasks.length
    ? Math.round((doneCount / tasks.length) * 100)
    : 0;

  return (
    <div style={{ padding: 20 }}>
      <h1>Real-time Kanban Board 🚀</h1>

      {/* CREATE */}
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter task..."
      />
      <button onClick={createTask}>Add Task</button>

      {/* 📊 Progress Bar */}
      <div style={{ marginTop: 20 }}>
        <p>Progress: {progress}%</p>
        <div
          style={{
            width: 300,
            height: 20,
            background: "#eee",
            borderRadius: 10,
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              background: "green",
              borderRadius: 10,
            }}
          />
        </div>
      </div>

      {/* COLUMNS */}
      <div style={{ display: "flex", gap: 20, marginTop: 30 }}>
        {columns.map((col) => (
          <div key={col} style={{ border: "1px solid gray", padding: 10 }}>
            <h3>{col.toUpperCase()}</h3>

            {tasks
              .filter((t) => t.status === col)
              .map((task) => (
                <div
                  key={task.id}
                  style={{
                    border: "1px solid black",
                    padding: 5,
                    marginBottom: 5,
                  }}
                >
                  <p>{task.title}</p>

                  {/* ACTIONS */}
                  <button onClick={() => updateTask(task.id)}>Edit</button>
                  <button onClick={() => deleteTask(task.id)}>Delete</button>

                  {columns
                    .filter((c) => c !== col)
                    .map((c) => (
                      <button key={c} onClick={() => moveTask(task.id, c)}>
                        → {c}
                      </button>
                    ))}
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
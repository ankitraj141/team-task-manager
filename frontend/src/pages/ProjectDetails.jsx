import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios";

function ProjectDetails() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    dueDate: "",
  });

  // ================= FETCH PROJECT =================
  const fetchProject = async () => {
    try {
      const res = await API.get(`/projects/${id}`);
      setProject(res.data);
    } catch (error) {
      console.log(error);
      alert("Failed to load project");
    }
  };

  // ================= FETCH TASKS =================
  const fetchTasks = async () => {
    try {
      const res = await API.get(`/tasks/project/${id}`);
      setTasks(res.data);
    } catch (error) {
      console.log(error);
      alert("Failed to load tasks");
    }
  };

  useEffect(() => {
    fetchProject();
    fetchTasks();
  }, [id]);

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // ================= CREATE TASK =================
  const createTask = async (e) => {
    e.preventDefault();

    try {
      await API.post("/tasks", {
        ...form,
        projectId: id,
      });

      alert("Task created 🚀");

      setForm({
        title: "",
        description: "",
        assignedTo: "",
        dueDate: "",
      });

      fetchTasks();
    } catch (error) {
      console.log("TASK CREATE ERROR:", error.response?.data);
      alert(error.response?.data?.message || "Failed to create task");
    }
  };

  if (!project) return <h3>Loading...</h3>;

  return (
    <div>
      <h2>Project Details</h2>

      {/* PROJECT INFO */}
      <h3>{project.name}</h3>
      <p>{project.description}</p>

      {/* MEMBERS */}
      <h4>Members</h4>
      {project.members.map((m) => (
        <div key={m._id}>
          👤 {m.user.name} ({m.role})
        </div>
      ))}

      <hr />

      {/* ================= CREATE TASK ================= */}
      <h4>Create Task</h4>

      <form onSubmit={createTask}>
        <input
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <br /><br />

        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />
        <br /><br />

        {/* ✅ FIXED: Dropdown instead of manual input */}
        <select
          name="assignedTo"
          value={form.assignedTo}
          onChange={handleChange}
          required
        >
          <option value="">Select Member</option>

          {project.members.map((m) => (
            <option key={m.user._id} value={m.user._id}>
              {m.user.name}
            </option>
          ))}
        </select>

        <br /><br />

        <input
          type="date"
          name="dueDate"
          value={form.dueDate}
          onChange={handleChange}
        />
        <br /><br />

        <button type="submit">Create Task</button>
      </form>

      <hr />

      {/* ================= TASK LIST ================= */}
      <h4>Tasks</h4>

      {tasks.length === 0 && <p>No tasks found</p>}

      {tasks.map((task) => (
        <div
          key={task._id}
          style={{ border: "1px solid black", margin: 10, padding: 10 }}
        >
          <h4>{task.title}</h4>
          <p>{task.description}</p>
          <p>Status: {task.status}</p>
          <p>Assigned To: {task.assignedTo?.name}</p>
        </div>
      ))}
    </div>
  );
}

export default ProjectDetails;
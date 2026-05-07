import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const navigate = useNavigate();

  // Fetch projects
  const fetchProjects = async () => {
    try {
      const res = await API.get("/projects");
      setProjects(res.data);
    } catch (error) {
      alert("Failed to load projects");
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Handle input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Create project
  const createProject = async (e) => {
    e.preventDefault();

    try {
      await API.post("/projects", form);

      alert("Project created 🚀");

      setForm({ name: "", description: "" });

      fetchProjects();
    } catch (error) {
      alert("Failed to create project");
    }
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: "15px" }}>📁 My Projects</h2>

      {/* CREATE PROJECT FORM */}
      <div className="card">
        <h3>Create New Project</h3>

        <form onSubmit={createProject}>
          <div>
            <input
              type="text"
              name="name"
              placeholder="Project Name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <input
              type="text"
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <button type="submit" style={{ marginTop: "10px" }}>
            + Create Project
          </button>
        </form>
      </div>

      {/* PROJECT LIST */}
      <h3 style={{ marginTop: "20px" }}>Your Projects</h3>

      {projects.length === 0 && (
        <p>No projects found. Create your first project 🚀</p>
      )}

      {projects.map((project) => (
        <div
          key={project._id}
          className="card"
          onClick={() => navigate(`/projects/${project._id}`)}
          style={{ cursor: "pointer" }}
        >
          <h3>📌 {project.name}</h3>
          <p>{project.description}</p>
        </div>
      ))}
    </div>
  );
}

export default Projects;

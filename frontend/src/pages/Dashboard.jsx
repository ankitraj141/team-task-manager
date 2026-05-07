import { useEffect, useState } from "react";
import API from "../api/axios";

function Dashboard() {
  const [data, setData] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
  });

  const fetchDashboard = async () => {
    try {
      const res = await API.get("/tasks/dashboard/summary");
      setData(res.data);
    } catch (error) {
      alert("Failed to load dashboard");
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="container">
      <h2>📊 Dashboard</h2>

      <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>

        {/* Total Tasks */}
        <div className="card" style={{ flex: 1 }}>
          <h3>📌 Total Tasks</h3>
          <h2>{data.totalTasks}</h2>
        </div>

        {/* Completed */}
        <div className="card" style={{ flex: 1 }}>
          <h3>✅ Completed</h3>
          <h2 style={{ color: "green" }}>{data.completedTasks}</h2>
        </div>

        {/* Pending */}
        <div className="card" style={{ flex: 1 }}>
          <h3>⏳ Pending</h3>
          <h2 style={{ color: "orange" }}>{data.pendingTasks}</h2>
        </div>

        {/* Overdue */}
        <div className="card" style={{ flex: 1 }}>
          <h3>⚠️ Overdue</h3>
          <h2 style={{ color: "red" }}>{data.overdueTasks}</h2>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
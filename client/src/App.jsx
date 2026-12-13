
import { useState, useEffect } from "react";
import "./App.css";

import Login from "./pages/Login";
import Equipment from "./pages/Equipment";
import Issues from "./pages/Issues";
import RepairPassports from "./pages/RepairPassports";

import { useAuth } from "./context/AuthContext";
import API from "./api";

function App() {
  const { user, logout } = useAuth();

  const [activePage, setActivePage] = useState("Dashboard");
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // Fetch real dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      if (!user) {
        setDashboardLoading(false);
        return;
      }

      try {
        setDashboardLoading(true);

        const response = await API.get("/analytics/dashboard");

        setDashboardData(response.data);
        setDashboardError("");
      } catch (error) {
        setDashboardError(
          error.response?.data?.message ||
            "Unable to load dashboard data."
        );
      } finally {
        setDashboardLoading(false);
      }
    };

    fetchDashboard();
  }, [user]);

  if (!user) {
    return <Login />;
  }

  const menuItems = [
    "Dashboard",
    "Equipment",
    "Issues",
    "Repair Passports",
  ];

  const equipmentStats = dashboardData?.equipment || {};
  const issues = dashboardData?.issues || {};
  const repairs = dashboardData?.repairs || {};

  const openIssues =
    (issues.reported || 0) + (issues.inProgress || 0);

  const recentIssues = dashboardData?.recentIssues || [];

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">T</div>
          <div>
            <h2>TraceBench</h2>
            <span>Laboratory Management</span>
          </div>
        </div>

        <p className="menu-heading">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={`menu-item ${
                activePage === item ? "active" : ""
              }`}
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        {/* User Profile and Logout */}
        <div className="sidebar-bottom">
          <div className="profile-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>

          <button
            className="logout-button"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">
              Workspace / {activePage}
            </p>
            <h1>{activePage}</h1>
          </div>

          <div className="topbar-right">
            <span className="system-status">
              <span className="status-dot"></span>
              System Operational
            </span>

            <div className="header-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <>
            <section className="welcome-section">
              <div>
                <h2>Welcome back, {user?.name}!</h2>
                <p>
                  Here's what's happening across your laboratory today.
                </p>
              </div>

              <span className="date-label">
                TraceBench Overview
              </span>
            </section>

            {dashboardLoading ? (
              <section className="content-card">
                Loading dashboard data...
              </section>
            ) : dashboardError ? (
              <section className="content-card">
                <p className="login-error">{dashboardError}</p>
              </section>
            ) : (
              <>
                {/* Live Statistics */}
                <section className="stats-grid">
                  <div className="stat-card">
                    <p>Total Equipment</p>
                    <h2>{equipmentStats.total ?? 0}</h2>
                    <span>Registered equipment</span>
                  </div>

                  <div className="stat-card">
                    <p>Operational</p>
                    <h2>{equipmentStats.operational ?? 0}</h2>
                    <span>Ready for use</span>
                  </div>

                  <div className="stat-card">
                    <p>Open Issues</p>
                    <h2>{openIssues}</h2>
                    <span>Needs attention</span>
                  </div>

                  <div className="stat-card">
                    <p>Repairs Completed</p>
                    <h2>{repairs.completed ?? 0}</h2>
                    <span>Verified repairs</span>
                  </div>
                </section>

                {/* Recent Issues */}
                <section className="content-card">
                  <div className="section-header">
                    <div>
                      <h3>Recent Maintenance Issues</h3>
                      <p>Latest reported equipment problems</p>
                    </div>

                    <button
                      className="secondary-button"
                      onClick={() => setActivePage("Issues")}
                    >
                      View all issues
                    </button>
                  </div>

                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>ISSUE</th>
                          <th>EQUIPMENT</th>
                          <th>PRIORITY</th>
                          <th>STATUS</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentIssues.length > 0 ? (
                          recentIssues.map((issue) => (
                            <tr key={issue._id}>
                              <td>
                                <strong>{issue.title}</strong>
                                <small>
                                  {issue.equipment?.equipmentId || "N/A"}
                                </small>
                              </td>

                              <td>
                                {issue.equipment?.name || "Unknown Equipment"}
                              </td>

                              <td>
                                <span className="priority-high">
                                  {issue.priority}
                                </span>
                              </td>

                              <td>
                                <span className="issue-status">
                                  {issue.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4">
                              No maintenance issues reported yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {/* Equipment Management */}
        {activePage === "Equipment" && <Equipment />}

        {/* Issues Management */}
        {activePage === "Issues" && <Issues />}

        {/* Repair Passports */}
        {activePage === "Repair Passports" && (
          <RepairPassports />
        )}
      </main>
    </div>
  );
}

export default App;

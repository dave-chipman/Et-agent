
import { useEffect, useState } from "react";
import AgentChat from "./components/AgentChat.jsx";

const API_URL = import.meta.env.VITE_API_URL || "";

const navigation = [
  { id: "overview", label: "Overview", icon: "◫" },
  { id: "agents", label: "AI Agents", icon: "✳" },
  { id: "chat", label: "Autopilot Chat", icon: "◉" },
  { id: "content", label: "Content Studio", icon: "▤" },
  { id: "growth", label: "Growth Engine", icon: "↗" },
  { id: "audience", label: "Audience", icon: "◎" },
  { id: "analytics", label: "Analytics", icon: "▥" },
  { id: "settings", label: "Settings", icon: "⚙" }
];

const agents = [
  {
    name: "Marketing Strategist",
    category: "STRATEGY",
    description: "Develops marketing plans, campaigns and positioning for E.T Tech.",
    status: "Foundation"
  },
  {
    name: "Market Research Agent",
    category: "RESEARCH",
    description: "Studies competitors, customer needs, market gaps and trends.",
    status: "Foundation"
  },
  {
    name: "Content Creator",
    category: "CONTENT",
    description: "Develops platform-specific ideas, scripts, captions and creative briefs.",
    status: "Foundation"
  },
  {
    name: "Social Growth Agent",
    category: "GROWTH",
    description: "Plans organic strategies to attract relevant followers and improve reach.",
    status: "Foundation"
  },
  {
    name: "Customer Acquisition Agent",
    category: "SALES",
    description: "Helps identify potential customers, prepare outreach and organise leads.",
    status: "Planned"
  },
  {
    name: "Performance Analyst",
    category: "ANALYTICS",
    description: "Evaluates content performance and recommends improvements.",
    status: "Planned"
  },
  {
    name: "Customer Support Agent",
    category: "SUPPORT",
    description: "Designed to assist with enquiries and customer communication.",
    status: "Planned"
  }
];

const platforms = [
  { name: "Facebook Page", detail: "Initial platform", status: "Account available" },
  { name: "TikTok", detail: "Initial platform", status: "Account available" },
  { name: "Instagram", detail: "Future integration", status: "Not connected" },
  { name: "WhatsApp Business", detail: "Future text integration", status: "Not connected" }
];

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function Overview({ apiStatus, profile }) {
  return (
    <>
      <SectionHeading
        eyebrow="COMMAND CENTRE"
        title="Business overview"
        description="Your central workspace for E.T Tech marketing and automation."
      />

      <div className="welcome-panel">
        <div>
          <span className="welcome-label">E.T TECH / ET AUTOPILOT</span>
          <h3>Build smarter. Grow strategically.</h3>
          <p>
            One intelligent workspace for research, content, customer
            acquisition and business growth.
          </p>
        </div>
        <div className="welcome-mark">ET</div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span>AI AGENTS</span>
          <strong>7</strong>
          <small>Designed agents</small>
        </div>
        <div className="stat-card">
          <span>SOCIAL PLATFORMS</span>
          <strong>2</strong>
          <small>Accounts available</small>
        </div>
        <div className="stat-card">
          <span>ACTIVE CAMPAIGNS</span>
          <strong>0</strong>
          <small>No campaigns tracked yet</small>
        </div>
        <div className="stat-card">
          <span>API STATUS</span>
          <strong className={apiStatus === "Connected" ? "status-good" : "status-wait"}>
            {apiStatus}
          </strong>
          <small>Backend connection</small>
        </div>
      </div>

      <div className="content-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">COMPANY INTELLIGENCE</span>
              <h3>What E.T Tech does</h3>
            </div>
            <span className="live-tag">PROFILE</span>
          </div>
          <p>
            {profile?.company?.description ||
              "E.T Tech designs intelligent digital systems, AI agents and automation solutions that help businesses improve operations and grow."}
          </p>
          <div className="positioning">
            Intelligent systems that automate business operations.
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PLATFORM CONNECTIONS</span>
              <h3>Social channels</h3>
            </div>
          </div>
          {platforms.map((platform) => (
            <div className="platform-row" key={platform.name}>
              <div>
                <strong>{platform.name}</strong>
                <small>{platform.detail}</small>
              </div>
              <span className="platform-status">{platform.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel next-panel">
        <span className="eyebrow">NEXT DEVELOPMENT PRIORITY</span>
        <h3>Turn the foundation into a working marketing system.</h3>
        <p>
          The next stages are connecting the AI provider, building the
          research workflow, creating content approval tools and adding
          genuine platform integrations.
        </p>
      </div>
    </>
  );
}

function Agents() {
  return (
    <>
      <SectionHeading
        eyebrow="INTELLIGENCE LAYER"
        title="AI agent directory"
        description="The specialist roles planned for the ET Autopilot system."
      />
      <div className="agent-grid">
        {agents.map((agent, index) => (
          <div className="agent-card" key={agent.name}>
            <div className="agent-top">
              <span className="agent-number">0{index + 1}</span>
              <span className={agent.status === "Foundation" ? "live-tag" : "planned-tag"}>
                {agent.status}
              </span>
            </div>
            <span className="eyebrow">{agent.category}</span>
            <h3>{agent.name}</h3>
            <p>{agent.description}</p>
          </div>
        ))}
      </div>
      <p className="notice">
        These are currently system roles and development foundations, not
        seven independently running AI agents.
      </p>
    </>
  );
}

function ContentStudio() {
  const [idea, setIdea] = useState("");
  const [platform, setPlatform] = useState("Facebook");
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadIdeas() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/content-ideas`);

      if (!response.ok) {
        throw new Error("Could not retrieve saved ideas.");
      }

      const result = await response.json();
      setIdeas(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIdeas();
  }, []);

  async function saveIdea(event) {
    event.preventDefault();

    if (!idea.trim()) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/content-ideas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: idea.trim(),
          platform
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save idea.");
      }

      setIdeas((current) => [result.data, ...current]);
      setIdea("");
    } catch (err) {
      setError(err.message || "Unable to save idea.");
    } finally {
      setSaving(false);
    }
  }

  async function removeIdea(id) {
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/content-ideas/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete idea.");
      }

      setIdeas((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || "Unable to delete idea.");
    }
  }

  return (
    <>
      <SectionHeading
        eyebrow="CREATIVE WORKSPACE"
        title="Content studio"
        description="Capture and organise campaign ideas for E.T Tech."
      />

      <div className="panel content-form-panel">
        <form onSubmit={saveIdea}>
          <label htmlFor="content-platform">Target platform</label>

          <select
            id="content-platform"
            value={platform}
            onChange={(event) => setPlatform(event.target.value)}
          >
            <option>Facebook</option>
            <option>TikTok</option>
            <option>Instagram</option>
          </select>

          <label htmlFor="content-idea">Content idea</label>

          <textarea
            id="content-idea"
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            placeholder="Describe a campaign, video or post idea..."
            rows="5"
            maxLength={5000}
          />

          <button
            className="primary-button"
            type="submit"
            disabled={saving || !idea.trim()}
          >
            {saving ? "Saving..." : "Save idea"}
          </button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3>Saved content ideas</h3>

          <button
            className="primary-button"
            type="button"
            onClick={loadIdeas}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {error && <p className="notice">{error}</p>}

        {loading ? (
          <p className="muted">Loading saved ideas...</p>
        ) : ideas.length === 0 ? (
          <p className="muted">No content ideas saved yet.</p>
        ) : (
          ideas.map((item) => (
            <div className="idea-row" key={item.id}>
              <div>
                <span className="live-tag">{item.platform}</span>
                <p>{item.text}</p>
                <small className="muted">
                  {new Date(item.createdAt).toLocaleString()}
                </small>
              </div>

              <button
                className="delete-button"
                type="button"
                onClick={() => removeIdea(item.id)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function Growth() {
  return (
    <>
      <SectionHeading
        eyebrow="ORGANIC ACQUISITION"
        title="Growth engine"
        description="A system for attracting relevant audiences and turning attention into customers."
      />
      <div className="content-grid">
        <div className="panel">
          <span className="eyebrow">DISCOVERY</span>
          <h3>Market and trend research</h3>
          <p>
            Identify relevant conversations, customer problems, competitors
            and content opportunities in Zambia.
          </p>
        </div>
        <div className="panel">
          <span className="eyebrow">DISTRIBUTION</span>
          <h3>Platform-specific content</h3>
          <p>
            Build content around how people actually discover and engage
            with businesses on Facebook and TikTok.
          </p>
        </div>
        <div className="panel">
          <span className="eyebrow">CONVERSION</span>
          <h3>Turn attention into enquiries</h3>
          <p>
            Create clear calls to action and improve the journey from
            discovering E.T Tech to contacting the business.
          </p>
        </div>
        <div className="panel">
          <span className="eyebrow">LEARNING</span>
          <h3>Improve from performance</h3>
          <p>
            Use real reach, views, engagement and enquiry data to decide
            what to improve next.
          </p>
        </div>
      </div>
      <p className="notice">
        No live trend collection or growth tracking is connected yet.
        Recommendations will require research and real platform data.
      </p>
    </>
  );
}

function Placeholder({ section }) {
  const details = {
    audience: {
      title: "Audience management",
      description: "A future workspace for organising leads, customer segments and enquiries."
    },
    analytics: {
      title: "Performance analytics",
      description: "A future workspace for tracking views, reach, engagement, followers and customer enquiries."
    },
    settings: {
      title: "System settings",
      description: "A future workspace for AI configuration, integrations, security and business preferences."
    }
  };

  const item = details[section];

  return (
    <>
      <SectionHeading
        eyebrow="SYSTEM WORKSPACE"
        title={item.title}
        description={item.description}
      />
      <div className="panel">
        <span className="planned-tag">Not implemented yet</span>
        <h3>This module is on the development roadmap.</h3>
        <p>
          We will build this module after the core backend and AI workflows
          are working.
        </p>
      </div>
    </>
  );
}


function LoginScreen({ onLogin }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    if (!password.trim()) {
      setError("Enter your dashboard password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Login failed.");
      }

      setPassword("");
      onLogin();
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="brand-icon">ET</div>
        <span className="eyebrow">E.T TECH / PRIVATE WORKSPACE</span>
        <h1>ET Autopilot</h1>
        <p>Sign in to access your intelligent business workspace.</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="admin-password">Dashboard password</label>

          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          {error && <p className="login-error">{error}</p>}

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Access dashboard"}
          </button>
        </form>

        <small>SECURED WORKSPACE · POWERED BY E.T TECH</small>
      </div>
    </div>
  );
}




  
export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [profile, setProfile] = useState(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  async function checkSession() {
    try {
      const response = await fetch(`${API_URL}/api/auth/session`, {
        credentials: "same-origin"
      });

      setAuthenticated(response.ok);
    } catch {
      setAuthenticated(false);
    } finally {
      setCheckingAuth(false);
    }
  }

  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    if (!authenticated) return;

    async function loadBackend() {
      try {
        const [healthResponse, profileResponse] = await Promise.all([
          fetch(`${API_URL}/api/health`),
          fetch(`${API_URL}/api/company-profile`)
        ]);

        if (!healthResponse.ok) {
          throw new Error("Backend health check failed");
        }

        setApiStatus("Connected");

        if (profileResponse.ok) {
          const profileResult = await profileResponse.json();
          setProfile(profileResult.data);
        }
      } catch {
        setApiStatus("Offline");
      }
    }

    loadBackend();
  }, [authenticated]);

  async function logout() {
    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "same-origin"
      });
    } finally {
      setAuthenticated(false);
      setActivePage("overview");
      setProfile(null);
      setApiStatus("Checking...");
    }
  }

  if (checkingAuth) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="brand-icon">ET</div>
          <h2>Checking secure session...</h2>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <LoginScreen
        onLogin={() => {
          setAuthenticated(true);
          setActivePage("overview");
        }}
      />
    );
  }

  const activeLabel =
    navigation.find((item) => item.id === activePage)?.label || "Overview";

  function renderPage() {
    switch (activePage) {
      case "agents":
        return <Agents />;

      case "chat":
        return <AgentChat />;

      case "content":
        return <ContentStudio />;

      case "growth":
        return <Growth />;

      case "audience":
      case "analytics":
      case "settings":
        return <Placeholder section={activePage} />;

      default:
        return <Overview apiStatus={apiStatus} profile={profile} />;
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">ET</div>
          <div>
            <strong>ET AUTOPILOT</strong>
            <span>POWERED BY E.T TECH</span>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={
                activePage === item.id ? "nav-item active" : "nav-item"
              }
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-indicator">
            <span
              className={
                apiStatus === "Connected"
                  ? "indicator-dot online"
                  : "indicator-dot"
              }
            />
            <span>Backend {apiStatus}</span>
          </div>
          <div className="sidebar-footer">E.T TECH © 2026</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">ET AUTOPILOT /</span>
            <strong>{activeLabel}</strong>
          </div>

          <div className="topbar-right">
            <span className="workspace-chip">E.T Tech Workspace</span>
            <button
              className="logout-button"
              type="button"
              onClick={logout}
            >
              Log out
            </button>
            <div className="user-avatar">ET</div>
          </div>
        </header>

        <div className="page-content">{renderPage()}</div>
      </main>
    </div>
  );
}

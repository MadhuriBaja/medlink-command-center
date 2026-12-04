
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import type { Mission } from "@/components/HospitalScene";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Bell,
  Bot,
  CheckCircle2,
  Clock3,
  Cross,
  History,
  MapPin,
  Package,
  Pill,
  Radio,
  ShieldCheck,
  Siren,
  Truck,
  Zap,
} from "lucide-react";

const HospitalScene = dynamic(
  () => import("@/components/HospitalScene"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: "420px",
          display: "grid",
          placeItems: "center",
          color: "#72d7ed",
          background: "#091525",
          borderRadius: "9px",
        }}
      >
        Loading 3D hospital environment...
      </div>
    ),
  }
);

type Request = {
  id: string;
  patient: string;
  ward: "Ward A" | "Ward B" | "Ward C";
  medicine: string;
  priority: "Critical" | "High" | "Routine";
  status: "Queued" | "Delivering" | "Delivered";
};

type CyberwaveStatus = "idle" | "sending" | "accepted" | "error";

type MissionRecord = {
  id: string;
  requestId: string;
  rover: Mission["robot"];
  ward: Request["ward"];
  medicine: string;
  priority: Request["priority"];
  startedAt: number;
  completedAt: number | null;
  status: "In progress" | "Completed";
  executionVerified: boolean;
};

type NavigationSection =
  | "overview"
  | "requests"
  | "robots"
  | "map"
  | "safety"
  | "history";

const DEMO_REQUESTS: Request[] = [
  {
    id: "MED-2041",
    patient: "Patient 01",
    ward: "Ward A",
    medicine: "Antibiotic Kit",
    priority: "Routine",
    status: "Queued",
  },
  {
    id: "MED-2042",
    patient: "Patient 02",
    ward: "Ward C",
    medicine: "Pain Relief Kit",
    priority: "High",
    status: "Queued",
  },
  {
    id: "MED-2043",
    patient: "Patient 03",
    ward: "Ward B",
    medicine: "Emergency Cardiac Kit",
    priority: "Critical",
    status: "Queued",
  },
  {
    id: "MED-2044",
    patient: "Patient 04",
    ward: "Ward A",
    medicine: "Emergency Medical Kit",
    priority: "Critical",
    status: "Queued",
  },
];

export default function Home() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");
  const [usingDemoData, setUsingDemoData] = useState(false);

  const [missionStarted, setMissionStarted] = useState(false);
  const [mission, setMission] = useState<Mission | null>(null);
  const [missionHistory, setMissionHistory] = useState<MissionRecord[]>([]);

  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [lastAssignedRover, setLastAssignedRover] =
    useState<Mission["robot"] | null>(null);

  const [cyberwaveStatus, setCyberwaveStatus] =
    useState<CyberwaveStatus>("idle");

  const [cyberwaveMessage, setCyberwaveMessage] = useState(
    "Waiting for a delivery command."
  );

  const [executionVerified, setExecutionVerified] = useState(false);

  const [activeSection, setActiveSection] =
    useState<NavigationSection>("overview");

  // Load MongoDB requests. Use sample data if the database is unavailable.
  useEffect(() => {
    async function loadRequests() {
      try {
        setRequestsLoading(true);
        setRequestsError("");

        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
          throw new Error("NEXT_PUBLIC_API_URL is not configured.");
        }

        const response = await fetch(
          `${apiUrl}/api/requests`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}.`);
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("The backend returned an invalid requests list.");
        }

        const validRequests = data.filter(
          (item): item is Request =>
            item !== null &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.patient === "string" &&
            typeof item.ward === "string" &&
            typeof item.medicine === "string" &&
            ["Critical", "High", "Routine"].includes(item.priority) &&
            ["Queued", "Delivering", "Delivered"].includes(item.status)
        );

        setRequests(validRequests);
        setUsingDemoData(false);
        setRequestsError("");
      } catch (error) {
        console.warn("MongoDB unavailable. Loading local demo data.", error);

        setRequests([...DEMO_REQUESTS]);
        setUsingDemoData(true);
        setRequestsError(
          "MongoDB unavailable. Showing sample data in local demo mode. Changes are not saved to MongoDB."
        );
      } finally {
        setRequestsLoading(false);
      }
    }

    loadRequests();
  }, []);

  // Sidebar navigation.
  function navigateToSection(
    section: NavigationSection,
    elementId: string
  ) {
    setActiveSection(section);

    document.getElementById(elementId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  const delivered = requests.filter(
    (r) => r.status === "Delivered"
  ).length;

  const active = requests.filter(
    (r) => r.status === "Delivering"
  ).length;

  const queued = requests.filter(
    (r) => r.status === "Queued"
  ).length;

  const selectedRequest = requests.find(
    (r) => r.id === activeRequestId
  );

  // Dispatch the highest-priority medicine request.
  async function dispatchEmergency() {
    if (missionStarted || cyberwaveStatus === "sending") {
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      setCyberwaveStatus("error");
      setCyberwaveMessage("NEXT_PUBLIC_API_URL is not configured.");
      return;
    }

    const priorityOrder = {
      Critical: 0,
      High: 1,
      Routine: 2,
    };

    const request = requests
      .filter((r) => r.status === "Queued")
      .sort(
        (a, b) =>
          priorityOrder[a.priority] - priorityOrder[b.priority]
      )[0];

    if (!request) {
      setCyberwaveMessage("There are no pending medicine requests.");
      return;
    }

    const assignedRover: Mission["robot"] =
      missionHistory.length % 2 === 0 ? "Rover 1" : "Rover 2";

    const missionId = `MIS-${String(
      missionHistory.length + 1
    ).padStart(3, "0")}`;

    setCyberwaveStatus("sending");
    setCyberwaveMessage(
      `Sending a movement command for ${request.id} to Cyberwave...`
    );

    setActiveRequestId(request.id);
    setLastAssignedRover(assignedRover);
    setExecutionVerified(false);

    try {
      // STEP 1: Publish the command to Cyberwave Playground.
      const commandResponse = await fetch(
        `${apiUrl}/api/robot/command`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            command: "move_forward",
          }),
        }
      );

      const commandResult = await commandResponse.json();

      if (!commandResponse.ok || !commandResult.success) {
        throw new Error(
          commandResult.detail || "Cyberwave rejected the command."
        );
      }

      const verified =
        commandResult.execution_verified === true;

      // STEP 2: Update MongoDB when using real database records.
      // If MongoDB fails, continue with the local demo mission.
      let updatedRequest: Request = {
        ...request,
        status: "Delivering",
      };

      if (!usingDemoData) {
        try {
          const updateResponse = await fetch(
            `${apiUrl}/api/requests/${encodeURIComponent(request.id)}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                ...request,
                status: "Delivering",
              }),
            }
          );

          if (!updateResponse.ok) {
            throw new Error(
              `MongoDB status update returned ${updateResponse.status}.`
            );
          }

          const updateResult = await updateResponse.json();
          const savedRequest = updateResult.request;

          if (
            !savedRequest ||
            !savedRequest.id ||
            !savedRequest.priority ||
            !savedRequest.status
          ) {
            throw new Error("Invalid updated request returned by backend.");
          }

          updatedRequest = savedRequest as Request;
        } catch (databaseError) {
          console.warn(
            "MongoDB update failed. Continuing in local demo mode.",
            databaseError
          );

          setUsingDemoData(true);
          setRequestsError(
            "MongoDB unavailable. This delivery is tracked locally and is not saved to MongoDB."
          );
        }
      }

      // Update the visible request locally.
      setRequests((previous) =>
        previous.map((r) =>
          r.id === request.id ? updatedRequest : r
        )
      );

      setCyberwaveStatus("accepted");
      setCyberwaveMessage(
        `${commandResult.message} Request: ${request.id}. Assigned local rover: ${assignedRover}.`
      );

      setExecutionVerified(verified);

      // Start the local 3D hospital visualization.
      setMissionStarted(true);

      setMission({
        id: missionId,
        active: true,
        robot: assignedRover,
        ward: request.ward,
      });

      // Record the acknowledged mission locally.
      const startedAt = Date.now();

      setMissionHistory((previous) => [
        {
          id: missionId,
          requestId: request.id,
          rover: assignedRover,
          ward: request.ward,
          medicine: request.medicine,
          priority: request.priority,
          startedAt,
          completedAt: null,
          status: "In progress",
          executionVerified: verified,
        },
        ...previous,
      ]);

      // Stop only the local animation after seven seconds.
      // Do not mark the request as Delivered or mission Completed.
      window.setTimeout(() => {
        setMissionStarted(false);
        setMission(null);

        setCyberwaveMessage(
          `The local 3D animation for ${request.id} has finished. Delivery remains unverified.`
        );
      }, 7000);
    } catch (error) {
      setCyberwaveStatus("error");

      setCyberwaveMessage(
        error instanceof Error
          ? error.message
          : "Could not communicate with the Cyberwave backend."
      );

      setActiveRequestId(null);
      setLastAssignedRover(null);
    }
  }

  // Add an emergency request. In demo mode, add it locally.
  async function addEmergency() {
    const highestId = requests.reduce((highest, request) => {
      const match = request.id.match(/^MED-(\d+)$/);
      return match
        ? Math.max(highest, Number(match[1]))
        : highest;
    }, 2040);

    const nextId = highestId + 1;

    const newRequest: Request = {
      id: `MED-${nextId}`,
      patient: `Patient ${String(nextId - 2040).padStart(2, "0")}`,
      ward: nextId % 2 === 0 ? "Ward A" : "Ward C",
      medicine: "Emergency Medical Kit",
      priority: "Critical",
      status: "Queued",
    };

    // Demo mode: do not send sample data to MongoDB.
    if (usingDemoData) {
      setRequests((previous) => [...previous, newRequest]);
      setRequestsError(
        "Local demo mode: this emergency request is not saved to MongoDB."
      );
      return;
    }

    try {
      setRequestsError("");

      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      if (!apiUrl) {
        throw new Error("NEXT_PUBLIC_API_URL is not configured.");
      }

      const response = await fetch(`${apiUrl}/api/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newRequest),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}.`);
      }

      const result = await response.json();
      const savedRequest: Request = result.request ?? result;

      if (!savedRequest || !savedRequest.id || !savedRequest.priority) {
        throw new Error("The backend returned an invalid saved request.");
      }

      setRequests((previous) => [...previous, savedRequest]);
    } catch (error) {
      console.warn("MongoDB unavailable. Adding emergency locally.", error);

      setUsingDemoData(true);
      setRequests((previous) => [...previous, newRequest]);
      setRequestsError(
        "MongoDB unavailable. Emergency request added locally for the demo; it is not saved to MongoDB."
      );
    }
  }

  const dispatchDisabled =
    missionStarted ||
    cyberwaveStatus === "sending" ||
    queued === 0;

  const navigationItems: {
    label: string;
    icon: ReactNode;
    section: NavigationSection;
    target: string;
  }[] = [
    {
      label: "Overview",
      icon: <Activity size={18} />,
      section: "overview",
      target: "overview-section",
    },
    {
      label: "Medicine requests",
      icon: <Package size={18} />,
      section: "requests",
      target: "medicine-requests",
    },
    {
      label: "Robot fleet",
      icon: <Bot size={18} />,
      section: "robots",
      target: "robot-fleet",
    },
    {
      label: "Hospital map",
      icon: <MapPin size={18} />,
      section: "map",
      target: "hospital-map",
    },
    {
      label: "Safety controls",
      icon: <ShieldCheck size={18} />,
      section: "safety",
      target: "safety-controls",
    },
    {
      label: "Mission history",
      icon: <History size={18} />,
      section: "history",
      target: "mission-history",
    },
  ];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Cross size={23} />
          </div>

          <div>
            <div className="brand-name">
              med<span>link</span>
            </div>
            <div className="brand-caption">
              HOSPITAL LOGISTICS AI
            </div>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {navigationItems.slice(0, 4).map((item) => (
            <button
              key={item.section}
              type="button"
              className={`nav-item ${
                activeSection === item.section ? "active" : ""
              }`}
              onClick={() =>
                navigateToSection(item.section, item.target)
              }
              aria-current={
                activeSection === item.section ? "page" : undefined
              }
              style={{
                width: "100%",
                border: "none",
                textAlign: "left",
                fontFamily: "inherit",
                fontSize: "inherit",
                cursor: "pointer",
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-label">SYSTEM</div>

        <nav className="navigation">
          {navigationItems.slice(4).map((item) => (
            <button
              key={item.section}
              type="button"
              className={`nav-item ${
                activeSection === item.section ? "active" : ""
              }`}
              onClick={() =>
                navigateToSection(item.section, item.target)
              }
              aria-current={
                activeSection === item.section ? "page" : undefined
              }
              style={{
                width: "100%",
                border: "none",
                textAlign: "left",
                fontFamily: "inherit",
                fontSize: "inherit",
                cursor: "pointer",
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot" />
            <div>
              <strong>Cyberwave SDK connected</strong>
              <small>Playground command publishing</small>
            </div>
          </div>

          <div className="profile">
            <div className="avatar">ML</div>
            <div>
              <strong>Hospital Admin</strong>
              <small>Operations team</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div>
            <div className="breadcrumb">
              WORKSPACE / {activeSection.toUpperCase()}
            </div>
            <h1>Command Center</h1>
            <p>
              Monitor hospital deliveries and coordinate your robot fleet.
            </p>
          </div>

          <div className="topbar-actions">
            <div className="live-indicator">
              <span className="status-dot" /> CYBERWAVE LINK
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="top-avatar">HA</div>
          </div>
        </header>

        <div className="content" id="overview-section">
          <div className="welcome-row">
            <div>
              <h2>Hospital overview</h2>
              <p>
                Here&apos;s what&apos;s happening across your hospital today.
              </p>
            </div>

            <div className="date-chip">
              <Clock3 size={15} /> Demo environment
            </div>
          </div>

          <div className="stats-grid">
            <StatCard
              icon={<Pill />}
              label="Medicine requests"
              value={String(requests.length).padStart(2, "0")}
              note="Total requests"
              tone="blue"
            />

            <StatCard
              icon={<Truck />}
              label="Active deliveries"
              value={String(active).padStart(2, "0")}
              note="Local demo missions"
              tone="purple"
            />

            <StatCard
              icon={<CheckCircle2 />}
              label="Completed"
              value={String(delivered).padStart(2, "0")}
              note="Local demo deliveries"
              tone="green"
            />

            <StatCard
              icon={<Bot />}
              label="Local rover models"
              value="02"
              note="3D hospital visualization"
              tone="orange"
            />
          </div>

          <div className="section-heading">
            <div>
              <h2>Hospital operations</h2>
              <p>Hospital delivery network visualization</p>
            </div>

            <div className="online-label">
              <span className="status-dot" />
              {missionStarted
                ? `1 LOCAL DEMO MISSION · ${mission?.robot ?? ""}`
                : "HOSPITAL VISUALIZATION"}
            </div>
          </div>

          <div className="operations-grid">
            <section className="map-card" id="hospital-map">
              <div className="card-heading">
                <div>
                  <h3>3D Hospital Environment</h3>
                  <p>Local isometric hospital visualization</p>
                </div>

                <span className="simulation-tag">
                  <Radio size={13} /> LOCAL 3D DEMO
                </span>
              </div>

              <div
                id="robot-fleet"
                style={{
                  width: "100%",
                  height: "420px",
                  overflow: "hidden",
                  borderRadius: "9px",
                  border: "1px solid #1d3147",
                  scrollMarginTop: "24px",
                }}
              >
                <HospitalScene mission={mission} />
              </div>

              <div className="map-footer">
                <span>
                  <i className="legend-dot pharmacy-dot" /> Pharmacy
                </span>
                <span>
                  <i className="legend-dot ward-dot" /> Patient wards
                </span>
                <span>
                  <i className="legend-dot robot-dot" /> Local rover models
                </span>
              </div>
            </section>

            <section className="ai-card">
              <div className="ai-heading">
                <div className="ai-symbol">
                  <Zap size={20} />
                </div>

                <div>
                  <h3>AI Dispatch Assistant</h3>
                  <p>Rule-based decision support</p>
                </div>

                <span className="ai-live">ACTIVE</span>
              </div>

              <div className="ai-message">
                <span className="message-label">
                  LATEST DECISION
                </span>

                <div className="priority-pill">
                  <Siren size={13} />
                  {selectedRequest
                    ? `${String(selectedRequest.priority ?? "Routine").toUpperCase()} PRIORITY`
                    : "DELIVERY PRIORITY"}
                </div>

                <h3>
                  {missionStarted
                    ? `Delivery to ${selectedRequest?.ward ?? "hospital ward"} in progress`
                    : selectedRequest?.status === "Delivered"
                      ? "Local demo delivery completed"
                      : queued > 0
                        ? "Next medicine delivery ready"
                        : "All queued deliveries completed"}
                </h3>

                <p>
                  {selectedRequest
                    ? `${selectedRequest.medicine} for ${selectedRequest.patient}, destination ${selectedRequest.ward}.`
                    : "The dispatch assistant is ready to process medicine requests."}
                </p>
              </div>

              <div className="decision-detail">
                <span>Selected medicine</span>
                <strong>
                  {selectedRequest?.medicine ?? "Awaiting selection"}
                </strong>
              </div>

              <div className="decision-detail">
                <span>Destination</span>
                <strong>
                  {selectedRequest?.ward ?? "Not assigned"}
                </strong>
              </div>

              <div className="decision-detail">
                <span>Assigned local rover</span>
                <strong>
                  {mission?.robot ??
                    lastAssignedRover ??
                    "Awaiting assignment"}
                </strong>
              </div>

              <div className="decision-detail">
                <span>Cyberwave command</span>
                <strong>
                  {cyberwaveStatus === "sending"
                    ? "Sending..."
                    : cyberwaveStatus === "accepted"
                      ? "Acknowledged"
                      : cyberwaveStatus === "error"
                        ? "Failed"
                        : "Waiting"}
                </strong>
              </div>

              <div className="ai-explanation">
                <ShieldCheck size={16} />
                <span>
                  Dispatch automatically selects Critical requests first,
                  followed by High and Routine requests. Local rover
                  assignments alternate between Rover 1 and Rover 2.
                  These rover movements are local 3D animations.
                </span>
              </div>
            </section>
          </div>

          {/* CYBERWAVE STATUS / SAFETY CONTROLS */}
          <section
            id="safety-controls"
            style={{
              marginTop: "20px",
              padding: "18px",
              border: "1px solid #1d3147",
              borderRadius: "10px",
              background: "#0b1929",
              scrollMarginTop: "24px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "10px",
              }}
            >
              {cyberwaveStatus === "error" ? (
                <AlertCircle size={19} color="#fb7185" />
              ) : (
                <Radio size={19} color="#38bdf8" />
              )}

              <strong style={{ color: "#e5f3ff" }}>
                Cyberwave Integration Status
              </strong>
            </div>

            <p
              style={{
                color: "#a8bfd4",
                fontSize: "13px",
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {cyberwaveMessage}
            </p>

            <p
              style={{
                color: executionVerified ? "#4ade80" : "#fbbf24",
                fontSize: "12px",
                marginTop: "9px",
                marginBottom: 0,
              }}
            >
              {executionVerified
                ? "Robot execution verified by the connected runtime."
                : "Command acknowledgement is not proof of robot movement. Live movement has not been verified."}
            </p>
          </section>

          {/* MEDICINE REQUESTS */}
          <div
            className="section-heading requests-heading"
            id="medicine-requests"
            style={{ scrollMarginTop: "24px" }}
          >
            <div>
              <h2>Medicine requests</h2>
              <p>Manage and monitor incoming deliveries</p>
            </div>

            <button
              className="secondary-button"
              onClick={addEmergency}
              disabled={missionStarted || cyberwaveStatus === "sending"}
            >
              <Bell size={15} /> Add emergency
            </button>
          </div>

          <section className="requests-card">
            {requestsLoading && (
              <p style={{ color: "#a8bfd4", padding: "15px" }}>
                Loading medicine requests...
              </p>
            )}

            {requestsError && (
              <p
                role="status"
                style={{
                  color: usingDemoData ? "#fbbf24" : "#fb7185",
                  padding: "15px",
                  fontSize: "13px",
                }}
              >
                {requestsError}
              </p>
            )}

            {!requestsLoading && requests.length === 0 && (
              <p style={{ color: "#a8bfd4", padding: "15px" }}>
                No medicine requests found. Add an emergency request to begin.
              </p>
            )}

            <div className="table-header">
              <span>REQUEST</span>
              <span>MEDICINE</span>
              <span>DESTINATION</span>
              <span>PRIORITY</span>
              <span>STATUS</span>
            </div>

            {requests.map((request) => {
              const priority = request.priority ?? "Routine";
              const status = request.status ?? "Queued";

              return (
                <div className="request-row" key={request.id}>
                  <div>
                    <strong>{request.id}</strong>
                    <small>{request.patient}</small>
                  </div>

                  <div className="medicine-cell">
                    <Pill size={16} />
                    {request.medicine}
                  </div>

                  <div>{request.ward}</div>

                  <div>
                    <span
                      className={`priority-badge ${priority.toLowerCase()}`}
                    >
                      {priority}
                    </span>
                  </div>

                  <div>
                    <span
                      className={`request-status ${status.toLowerCase()}`}
                    >
                      {status}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          {/* MISSION HISTORY */}
          <div
            className="section-heading requests-heading"
            id="mission-history"
            style={{ scrollMarginTop: "24px" }}
          >
            <div>
              <h2>Mission history</h2>
              <p>
                Track completed and active local delivery missions
              </p>
            </div>

            <div className="date-chip">
              <History size={15} />
              {missionHistory.length} recorded missions
            </div>
          </div>

          <section
            style={{
              background: "#0b1929",
              border: "1px solid #1d3147",
              borderRadius: "10px",
              overflow: "hidden",
            }}
          >
            {missionHistory.length === 0 ? (
              <div
                style={{
                  padding: "35px 20px",
                  textAlign: "center",
                  color: "#8fa9c0",
                }}
              >
                <History
                  size={30}
                  style={{ margin: "0 auto 12px", opacity: 0.65 }}
                />
                <strong style={{ display: "block", color: "#d8e8f5" }}>
                  No missions recorded yet
                </strong>
                <p style={{ fontSize: "13px", marginTop: "7px" }}>
                  Dispatch a medicine request to create your first mission
                  history record.
                </p>
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
                    gap: "12px",
                    padding: "14px 18px",
                    color: "#7895ae",
                    fontSize: "10px",
                    fontWeight: 700,
                    letterSpacing: "0.8px",
                    borderBottom: "1px solid #1d3147",
                  }}
                >
                  <span>MISSION / REQUEST</span>
                  <span>LOCAL ROVER</span>
                  <span>DESTINATION</span>
                  <span>STARTED</span>
                  <span>STATUS</span>
                </div>

                {missionHistory.map((record) => (
                  <div
                    key={record.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
                      gap: "12px",
                      alignItems: "center",
                      padding: "16px 18px",
                      borderBottom: "1px solid #172b40",
                      color: "#dceaf5",
                      fontSize: "12px",
                    }}
                  >
                    <div>
                      <strong>{record.id}</strong>
                      <small
                        style={{
                          display: "block",
                          color: "#829bb1",
                          marginTop: "5px",
                        }}
                      >
                        {record.requestId}
                      </small>
                      <small
                        style={{
                          display: "block",
                          color: "#829bb1",
                          marginTop: "3px",
                        }}
                      >
                        {record.medicine}
                      </small>
                    </div>

                    <div>
                      <strong>{record.rover}</strong>
                      <small
                        style={{
                          display: "block",
                          color: "#829bb1",
                          marginTop: "4px",
                        }}
                      >
                        Local 3D model
                      </small>
                    </div>

                    <div>
                      <strong>{record.ward}</strong>
                      <small
                        style={{
                          display: "block",
                          color: "#829bb1",
                          marginTop: "4px",
                        }}
                      >
                        {record.priority} priority
                      </small>
                    </div>

                    <div style={{ color: "#a8bfd4" }}>
                      {new Date(record.startedAt).toLocaleTimeString(
                        [],
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </div>

                    <div>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "5px 8px",
                          borderRadius: "5px",
                          background:
                            record.status === "Completed"
                              ? "#123b30"
                              : "#3c3017",
                          color:
                            record.status === "Completed"
                              ? "#4ade80"
                              : "#fbbf24",
                          fontSize: "10px",
                          fontWeight: 700,
                        }}
                      >
                        {record.status}
                      </span>

                      <small
                        style={{
                          display: "block",
                          color: "#829bb1",
                          marginTop: "5px",
                        }}
                      >
                        {record.executionVerified
                          ? "Execution verified"
                          : "Movement unverified"}
                      </small>
                    </div>
                  </div>
                ))}
              </>
            )}
          </section>

          <div className="demo-actions">
            <div>
              <strong>
                {queued > 0
                  ? "Ready to run the next delivery mission?"
                  : "All queued deliveries completed"}
              </strong>

              <p>
                {cyberwaveStatus === "sending"
                  ? "Sending a movement command to the Cyberwave Go2 twin..."
                  : cyberwaveStatus === "error"
                    ? "Cyberwave command failed. Check the backend connection before retrying."
                    : missionStarted
                      ? `${mission?.robot ?? "Rover"} is animating the local delivery to ${selectedRequest?.ward ?? "the ward"}.`
                      : queued > 0
                        ? `${queued} request(s) are waiting. Dispatch will select the highest-priority request.`
                        : "No pending requests. Add an emergency request to start another delivery."}
              </p>
            </div>

            <button
              className="primary-button"
              onClick={dispatchEmergency}
              disabled={dispatchDisabled}
            >
              <Truck size={17} />

              {cyberwaveStatus === "sending"
                ? "Contacting Cyberwave..."
                : missionStarted
                  ? "Delivering medicine..."
                  : queued === 0
                    ? "No pending deliveries"
                    : cyberwaveStatus === "error"
                      ? "Retry dispatch"
                      : delivered > 0
                        ? "Dispatch next delivery"
                        : "Dispatch emergency delivery"}
            </button>
          </div>

          <footer className="footer-note">
            <span>MEDLINK COMMAND CENTER</span>
            <span>
              Educational digital-twin integration · Local 3D visualization · No physical robot control
            </span>
          </footer>
        </div>
      </section>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
  note,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
  tone: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">
        <ArrowUpRight size={13} /> {note}
      </div>
    </div>
  );
}
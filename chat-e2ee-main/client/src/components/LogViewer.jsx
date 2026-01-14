import { useState, useEffect } from "react";
import { Shield, Download, X, AlertCircle, Info, AlertTriangle } from "lucide-react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const apiClient = axios.create({ baseURL: API_BASE_URL });

const severityColors = {
  INFO: "text-blue-400",
  WARNING: "text-yellow-400",
  CRITICAL: "text-red-400",
};

const severityIcons = {
  INFO: Info,
  WARNING: AlertTriangle,
  CRITICAL: AlertCircle,
};

// eslint-disable-next-line react/prop-types
export default function LogViewer({ onClose }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    eventType: "",
    username: "",
    severity: "",
    limit: 100,
  });

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.eventType) params.append("eventType", filters.eventType);
      if (filters.username) params.append("username", filters.username);
      if (filters.severity) params.append("severity", filters.severity);
      if (filters.limit) params.append("limit", filters.limit);

      const response = await apiClient.get(`/api/logs?${params.toString()}`);
      setLogs(response.data);
    } catch (error) {
      console.error("Error fetching logs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const exportLogs = () => {
    const dataStr = JSON.stringify(logs, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `security-logs-${new Date().toISOString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const headers = ["Timestamp", "Event Type", "Username", "Target User", "Severity", "Details", "IP Address"];
    const rows = logs.map((log) => [
      new Date(log.timestamp).toISOString(),
      log.eventType,
      log.username || "N/A",
      log.targetUser || "N/A",
      log.severity,
      log.details || "N/A",
      log.ipAddress || "N/A",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `security-logs-${new Date().toISOString()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="bg-[#0f131d] border border-white/10 rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-semibold text-white">Security Logs</h2>
            <span className="text-sm text-white/50">({logs.length} entries)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportLogs}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition flex items-center gap-2 text-sm"
            >
              <Download size={16} />
              Export JSON
            </button>
            <button
              onClick={exportCSV}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition flex items-center gap-2 text-sm"
            >
              <Download size={16} />
              Export CSV
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-white/10 bg-[#0a0d14]">
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-white/40 mb-1">Event Type</label>
              <input
                type="text"
                placeholder="Filter by event type"
                value={filters.eventType}
                onChange={(e) => setFilters({ ...filters, eventType: e.target.value })}
                className="w-full bg-[#060810] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1">Username</label>
              <input
                type="text"
                placeholder="Filter by username"
                value={filters.username}
                onChange={(e) => setFilters({ ...filters, username: e.target.value })}
                className="w-full bg-[#060810] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1">Severity</label>
              <select
                value={filters.severity}
                onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
                className="w-full bg-[#060810] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
              >
                <option value="">All</option>
                <option value="INFO">Info</option>
                <option value="WARNING">Warning</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1">Limit</label>
              <input
                type="number"
                placeholder="Limit"
                value={filters.limit}
                onChange={(e) => setFilters({ ...filters, limit: parseInt(e.target.value) || 100 })}
                className="w-full bg-[#060810] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50"
              />
            </div>
          </div>
        </div>

        {/* Logs List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-white/50">Loading logs...</div>
            </div>
          ) : logs.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Shield className="w-12 h-12 mx-auto mb-3 text-white/30" />
                <p className="text-white/50">No logs found</p>
              </div>
            </div>
          ) : (
            logs.map((log, index) => {
              const SeverityIcon = severityIcons[log.severity] || Info;
              return (
                <div
                  key={index}
                  className="bg-[#0a0d14] border border-white/5 rounded-xl p-4 hover:bg-white/5 transition"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <SeverityIcon className={`w-4 h-4 ${severityColors[log.severity]}`} />
                        <span className={`text-sm font-medium ${severityColors[log.severity]}`}>
                          {log.severity}
                        </span>
                        <span className="text-xs text-white/40">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white mb-1">{log.eventType}</div>
                      <div className="text-xs text-white/60 mb-2">{log.details}</div>
                      <div className="flex items-center gap-4 text-xs text-white/40">
                        {log.username && (
                          <span>
                            User: <span className="text-white/60">{log.username}</span>
                          </span>
                        )}
                        {log.targetUser && (
                          <span>
                            Target: <span className="text-white/60">{log.targetUser}</span>
                          </span>
                        )}
                        {log.ipAddress && (
                          <span>
                            IP: <span className="text-white/60">{log.ipAddress}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}


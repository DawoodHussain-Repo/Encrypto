import SecurityLog from "../models/SecurityLog.js";

export const SecurityLogger = async (event) => {
  try {
    const log = new SecurityLog({
      eventType: event.eventType,
      username: event.username,
      targetUser: event.targetUser,
      ipAddress: event.ipAddress,
      userAgent: event.userAgent,
      details: event.details,
      severity: event.severity,
    });
    await log.save();

    const timestamp = new Date().toISOString();

    console.log(
      `[${timestamp}] [${event.severity}] ${event.eventType} - User: ${
        event.username || "N/A"
      } Target: ${event.targetUser || "N/A"} IP: ${
        event.ipAddress || "N/A"
      } Details: ${event.details || "N/A"}`
    );
    return log;
  } catch (error) {
    console.error("Error initializing Security Logger:", error);
  }
};

export const getLogs = async (filters = {}, limit = 100) => {
  try {
    const query = {};
    if (filters.eventType) query.eventType = filters.eventType;
    if (filters.username) query.username = filters.username;
    if (filters.severity) query.severity = filters.severity;

    return await SecurityLog.find(query).sort({ timestamp: -1 }).limit(limit);
  } catch (err) {
    console.error("Error retrieving logs:", err);
    throw err;
  }
};

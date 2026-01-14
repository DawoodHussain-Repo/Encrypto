import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { SecurityLogger } from "../utils/logger.js";

export const register = async (req, res) => {
  const ipAddress = req.ip;
  const userAgent = req.headers["user-agent"];

  try {
    const { username, password, publicKey } = req.body;
    const existingUser = await User.findOne({ username });

    if (existingUser) {
      await SecurityLogger({
        eventType: "REGISTER_FAILURE",
        username,
        ipAddress,
        userAgent,
        details: "Username already exists",
        severity: "WARNING",
      });
      return res.status(400).json({ message: "Username already exists" });
    }

    const hashedPassword = bcrypt.hashSync(password, 8);
    const newUser = new User({ username, password: hashedPassword, publicKey });
    await newUser.save();

    await SecurityLogger({
      eventType: "REGISTER_SUCCESS",
      username,
      ipAddress,
      userAgent,
      details: "New user registered successfully",
      severity: "INFO",
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req, res) => {
  const ipAddress = req.ip || req.connection.remoteAddress;
  const userAgent = req.headers["user-agent"];

  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (!user) {
      await SecurityLogger({
        eventType: "AUTH_FAILURE",
        username,
        ipAddress,
        userAgent,
        details: "User not found",
        severity: "WARNING",
      });
      return res.status(404).json({ message: "User not found" });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      await SecurityLogger({
        eventType: "AUTH_FAILURE",
        username,
        ipAddress,
        userAgent,
        details: "Invalid password attempt",
        severity: "WARNING",
      });
      return res.status(401).json({ message: "Invalid password" });
    }

    await SecurityLogger({
      eventType: "AUTH_SUCCESS",
      username,
      ipAddress,
      userAgent,
      details: "User logged in successfully",
      severity: "INFO",
    });

    res.status(200).json({
      message: "Login successful",
      username: user.username,
      publicKey: user.publicKey,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

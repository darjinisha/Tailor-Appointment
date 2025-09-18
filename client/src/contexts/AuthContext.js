import React, { createContext, useContext, useReducer, useEffect } from "react";
import axios from "axios";

// Set axios base URL
axios.defaults.baseURL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const AuthContext = createContext();

const initialState = {
  user: null,
  token: localStorage.getItem("token"),
  isAuthenticated: false,
  loading: true,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN_SUCCESS":
      localStorage.setItem("token", action.payload.token);
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
      };
    case "LOGIN_FAIL":
    case "LOGOUT":
      localStorage.removeItem("token");
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
      };
    case "USER_LOADED":
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        loading: false,
      };
    case "AUTH_ERROR":
      localStorage.removeItem("token");
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Set auth token header
  const setAuthToken = (token) => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  };

  // Load user
  const loadUser = async () => {
    if (localStorage.token) {
      setAuthToken(localStorage.token);
    }

    try {
      const res = await axios.get("/api/auth/user");
      dispatch({ type: "USER_LOADED", payload: res.data });
    } catch (error) {
      console.error("Load user error:", error);
      dispatch({ type: "AUTH_ERROR" });
    }
  };

  // Register user
  const register = async (formData) => {
    try {
      console.log(
        "Sending registration request to:",
        `${axios.defaults.baseURL}/api/auth/register`
      );
      console.log("Registration data:", formData);

      const res = await axios.post("/api/auth/register", formData);
      console.log("Registration response:", res.data);

      dispatch({ type: "LOGIN_SUCCESS", payload: res.data });
      return { success: true };
    } catch (error) {
      console.error("Registration error details:", error);

      let message = "Registration failed";

      if (error.response) {
        // Server responded with error status
        console.error("Error response:", error.response);
        message =
          error.response.data?.message ||
          error.response.data?.errors?.[0]?.msg ||
          "Registration failed";
      } else if (error.request) {
        // Request was made but no response received
        console.error("No response received:", error.request);
        message = "No response from server. Please check your connection.";
      } else {
        // Something else happened
        console.error("Error setting up request:", error.message);
        message = "Error setting up request. Please try again.";
      }

      return { success: false, message };
    }
  };

  // Login user
  const login = async (formData) => {
    try {
      const res = await axios.post("/api/auth/login", formData);
      dispatch({ type: "LOGIN_SUCCESS", payload: res.data });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || "Login failed";
      return { success: false, message };
    }
  };

  // Logout user
  const logout = () => {
    dispatch({ type: "LOGOUT" });
  };

  // Update user profile
  const updateProfile = async (formData) => {
    try {
      const res = await axios.put("/api/auth/user", formData);
      dispatch({ type: "USER_LOADED", payload: res.data });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || "Profile update failed";
      return { success: false, message };
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    setAuthToken(state.token);
  }, [state.token]);

  const value = {
    user: state.user,
    token: state.token,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    register,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

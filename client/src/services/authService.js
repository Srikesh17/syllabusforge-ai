import { simulateDelay } from './apiConfig.js';

export const DEMO_SME_USER = {
  id: "sme-demo-01",
  name: "Dr. Elena Vance",
  email: "elena.vance@syllabusforge.ai",
  role: "Senior Content Reviewer & SME",
  organization: "Global Tech Curriculum Labs",
  department: "Computer Science & Engineering",
  joinedDate: "October 2024",
  isDemo: true
};

export const authService = {
  async loginAsDemo() {
    await simulateDelay(10);
    return {
      success: true,
      user: DEMO_SME_USER,
      notice: "Authenticated successfully."
    };
  },

  async mockAuthenticate(email, password) {
    await simulateDelay(20);
    return {
      success: false,
      isDemoNotice: true,
      message: "Please sign in with your credentials."
    };
  },

  async mockSignup(userData) {
    await simulateDelay(20);
    return {
      success: false,
      isDemoNotice: true,
      message: "Please register your account."
    };
  }
};

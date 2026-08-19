import { createContext } from "react";
import { IAuthContext } from "../types/AuthType";

const AuthContext = createContext<IAuthContext>({
  loggedInUser: undefined,
  login: async () => {},
  logout: async () => {},
  getLoggedInUser: async () => {},
  verifyOtp: async () => {},
  resendOtp: async () => {},
});

export default AuthContext;

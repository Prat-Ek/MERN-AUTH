"use client";
import { ReactNode, useCallback, useState } from "react";
import AuthContext from "../context/AuthContext";
import { CredentialType, IUserDetail } from "../types/AuthType";
import axiosClient, { ACCESS_COOKIE, REFRESH_COOKIE } from "../services/apiclient";
import Cookies from "js-cookie";

export default function AuthProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [loggedInUser, setLoggedInUser] = useState<undefined | IUserDetail>();

  const getLoggedInUser = useCallback(async (): Promise<void | IUserDetail> => {
    try {
      const accessToken = Cookies.get(ACCESS_COOKIE);
      if (!accessToken) return;
      const userResponse = await axiosClient.get("/auth/me");
      setLoggedInUser(userResponse.data.data);
      return userResponse.data.data;
    } catch (exception) {
      console.log(exception);
      throw exception;
    }
  }, []);

  const storeTokens = (
    accessToken: string,
    refreshToken: string,
    rememberMe = false,
  ) => {
    const secure =
      typeof window !== "undefined" && window.location.protocol === "https:";
    Cookies.set(ACCESS_COOKIE, accessToken, {
      secure,
      sameSite: "Lax",
      ...(rememberMe ? { expires: 30 } : {}),
    });
    Cookies.set(REFRESH_COOKIE, refreshToken, {
      secure,
      sameSite: "Lax",
      expires: 7,
    });
  };

  const userLogin = async (
    credentials: CredentialType,
  ): Promise<void | IUserDetail> => {
    try {
      const loginResponse = await axiosClient.post("/auth/login", credentials);
      const { accessToken, refreshToken } = loginResponse.data.data;
      storeTokens(accessToken, refreshToken, credentials.rememberMe);
      return await getLoggedInUser();
    } catch (exception) {
      console.log(exception);
      throw exception;
    }
  };

  const verifyOtp = async (
    email: string,
    otp: string,
  ): Promise<void | IUserDetail> => {
    try {
      const verifyResponse = await axiosClient.post("/auth/verify-otp", {
        email,
        otp,
      });
      const { accessToken, refreshToken } = verifyResponse.data.data;
      storeTokens(accessToken, refreshToken);
      return await getLoggedInUser();
    } catch (exception) {
      console.log(exception);
      throw exception;
    }
  };

  const resendOtp = async (email: string): Promise<void> => {
    try {
      await axiosClient.post("/auth/resend-otp", { email });
    } catch (exception) {
      console.log(exception);
      throw exception;
    }
  };

  const userLogout = async (): Promise<void> => {
    try {
      await axiosClient.post("/auth/logout");
    } catch (exception) {
      console.log(exception);
    } finally {
      Cookies.remove(ACCESS_COOKIE);
      Cookies.remove(REFRESH_COOKIE);
      setLoggedInUser(undefined);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        loggedInUser,
        login: userLogin,
        logout: userLogout,
        getLoggedInUser,
        verifyOtp,
        resendOtp,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
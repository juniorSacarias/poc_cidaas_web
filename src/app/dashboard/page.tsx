// Dashboard.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

// SDK
import {
  AuthenticationService, 
  User,
  RenewTokenOptions, 
} from "cidaas-javascript-sdk";

// Init Cidaas SDK
import { CidaasService } from "../init-cidaas";

// Types
import { AuthException } from "@/app/types/cidaas";

// Interfaces
import { StoredSessionData } from "@/app/interfaces/storedSessionDataInterface";

// Components
import ProtectedResourceFetcher from "@/app/dashboard/components/ProtectedResourceFetcher";

export default function Dashboard() {
  const protectedResourceUrl: string = "http://localhost:3001/api/protected-resource";

  const [data, setData] = useState<StoredSessionData | null>(null);

  const router = useRouter();

  useEffect(() => {
    const response = localStorage.getItem("response");
    const parsedData: StoredSessionData | null = response
      ? JSON.parse(response)
      : null;
    setData(parsedData);
    console.log("User data loaded:", parsedData);
  }, []);

  const onLogout = useCallback(async () => {
    const sdk = new CidaasService();
    const authenticationSrv = sdk.getAuthentication();
    try {
      await authenticationSrv.logout();
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      localStorage.removeItem("response");
      setData(null);
      router.push("https://abenacidaaspoc.ahamatic.com/");
    }
  }, [router]);

  const handleRefreshToken = useCallback(async () => {
    console.log("Trying to refresh token...");
    const sdk = new CidaasService();
    const authenticationSrv: AuthenticationService = sdk.getAuthentication();

    try {
      const refreshedUser: User = await authenticationSrv.renewToken();
      const newExpiresAt =
        Math.floor(Date.now() / 1000) + refreshedUser.expires_in!;

      const updatedData: StoredSessionData = {
        access_token: refreshedUser.access_token!,
        refresh_token: refreshedUser.refresh_token,
        id_token: refreshedUser.id_token,
        expires_in: refreshedUser.expires_in!,
        token_type: refreshedUser.token_type!,
        scope: refreshedUser.scope!, 
        profile: refreshedUser.profile,
        expires_at_timestamp: newExpiresAt,
      };

      localStorage.setItem("response", JSON.stringify(updatedData));
      setData(updatedData);
      console.log("Token refreshed successfully:", updatedData);
    } catch (error) {
      console.error("Error refreshing the token:", error);
      if (error instanceof AuthException) {
        console.error("AuthException during refresh:", error.message);
      }
      await onLogout();
    }
  }, [onLogout]);

  useEffect(() => {
    if (!data || !data.expires_at_timestamp) {
      return;
    }

    const expiresInMs =
      (data.expires_at_timestamp - Math.floor(Date.now() / 1000)) * 1000;
    const refreshBuffer = 5 * 60 * 1000; 

    let timeoutId: NodeJS.Timeout;

    if (expiresInMs > refreshBuffer) {
      timeoutId = setTimeout(() => {
        handleRefreshToken();
      }, expiresInMs - refreshBuffer);
      console.log(
        `Next refresh scheduled in ${Math.floor(
          (expiresInMs - refreshBuffer) / 1000
        )} seconds.`
      );
    } else if (expiresInMs > 0 && expiresInMs <= refreshBuffer) {
      console.log(
        "Token about to expire or already expired, trying to refresh immediately."
      );
      handleRefreshToken();
    } else {
      console.warn("Token already expired. Trying to refresh or forcing logout.");
      handleRefreshToken();
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [data, handleRefreshToken]);

  return (
     <div className="flex flex-col h-screen items-center justify-center bg-gray-900 text-white p-4">
      <h1 className="text-4xl font-bold mb-4">Dashboard</h1>

      {data?.profile?.given_name && (
        <p className="text-lg">Welcome, {data.profile.given_name}</p>
      )}
      {data?.profile?.email && <p className="text-md">{data.profile.email}</p>}
      <p className="text-sm text-gray-400 mb-6">See console for more user details</p>
      
      <div className="flex space-x-4 mb-8">
        <button
          className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-300 ease-in-out"
          onClick={handleRefreshToken}
        >
          Refrescar Token Manualmente
        </button>
        <button
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-300 ease-in-out"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>


        <ProtectedResourceFetcher
          accessToken={data?.access_token || null}
          resourceUrl={protectedResourceUrl}
          onUnauthorized={onLogout} // Si el recurso protegido devuelve 401/403, cerramos sesión
        />
      
    </div>
  );
}
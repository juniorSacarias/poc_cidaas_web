"use client";

import { useCallback, useState } from "react";
import axios, { AxiosError } from "axios";

// Interface

import { ProtectedResourceFetcherProps } from "@/app/interfaces/protectedResourceFetcherPropsInterface";

export default function ProtectedResourceFetcher({
    accessToken,
    resourceUrl,
    onUnauthorized,
}: ProtectedResourceFetcherProps) {
    const [responseData, setResponseData] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchProtectedResource = useCallback(async () => {
        setError(null);
        setResponseData(null);

        if (!accessToken) {
            console.warn("Access Token is required to fetch the protected resource.");
            setError("Access Token is required to fetch the protected resource.");
            return;
        }

        try {
            const response = await axios.get(resourceUrl, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (response.status === 200) {
                setResponseData(JSON.stringify(response.data, null, 2));
                console.log("Protected resource fetched successfully:", response.data);
            } else {
                setError(`Error: ${response.status} - ${JSON.stringify(response.data || response.statusText)}`);
            }
        } catch (error) {
            const axiosError = error as AxiosError;

            if (axiosError.response) {
                const statusCode = axiosError.response.status;
                const responseData = axiosError.response.data;
                const errorMessage = responseData ? JSON.stringify(responseData) : axiosError.message;

                 console.error(`Error ${statusCode}: ${errorMessage}`);
                setError(`Error: ${statusCode} - ${errorMessage}`);

                if (statusCode === 401 || statusCode === 403) {
                    onUnauthorized();
                }
            } else if (axiosError.request) {
                console.error("No server response received:", axiosError.message);
                setError("No server response received. Please check your network connection.");
            } else {
                console.error("Error setting up request:", axiosError.message);
                setError(`Error setting up request: ${axiosError.message}`);
            }
        }
    }, [accessToken, resourceUrl, onUnauthorized]);

    return (
        <div className="mt-8 p-6 bg-gray-800 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4 text-white">Recurso Protegido</h2>
            <button
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded transition duration-300 ease-in-out"
                onClick={fetchProtectedResource}
                disabled={!accessToken}
            >
                {accessToken ? "Fetch Protected Resource" : "Login to Access"}
            </button>

            {error && (
                <p className="mt-4 text-red-400 text-sm">
                **Error:** {error}
                </p>
            )}

            {responseData && (
                <div className="mt-4 p-4 bg-gray-700 rounded-md text-sm break-words">
                    <p className="font-semibold text-gray-300">Datos del Servidor:</p>
                    <pre className="whitespace-pre-wrap text-gray-200">
                        {responseData}
                    </pre>
                </div>
            )}

            {!accessToken && (
                <p className="mt-4 text-yellow-400 text-sm">
                Necesitas un Access Token para acceder a este recurso. Inicia sesión primero.
                </p>
            )}
        </div>
    )
}
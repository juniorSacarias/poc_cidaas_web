// src/types/cidaas.ts

// Si el SDK de cidaas-javascript-sdk exporta una interfaz para su TokenResponse,
// sería mejor importarla directamente. Por ejemplo:
// import { TokenResponse as CidaasSdkTokenResponse } from "cidaas-javascript-sdk";
// export type CidaasTokenResponse = CidaasSdkTokenResponse;

// Si no, podemos definir una basada en lo que esperamos:
export interface CidaasTokenResponse {
  access_token: string;
  refresh_token?: string; // El SDK podría rotar el refresh token
  id_token: string;
  expires_in: number; // Tiempo de vida del access_token en segundos
  // El SDK también podría devolver otros campos como:
  // scope: string;
  // token_type: string;
  // expires_at: number; // timestamp de expiración (Unix ms), útil para el lado del cliente
  
  // Si tu 'parsedData.profile' viene de algún lugar, asegúrate de que esté aquí.
  // Es común que el perfil se obtenga del id_token o de un endpoint /userinfo aparte.
  profile?: { // Esto es una suposición basada en tu `data?.profile?.given_name`
    given_name?: string;
    email?: string;
    [key: string]: any; // Permitir otras propiedades del perfil
  };
  // Si el SDK proporciona un objeto de "user", también lo puedes añadir
  user?: {
    sub: string;
    [key: string]: any;
  }
}

// Para las excepciones, el SDK también puede tener sus propias clases de error.
// Si no, o si quieres una capa de abstracción, mantén esta.
export class AuthException extends Error {
  message: string;
  innerException?: unknown;
  stackTrace?: string;
  errorCode?: string;
  errorDescription?: string;

  constructor({
    message,
    innerException,
    stackTrace,
    errorCode,
    errorDescription,
  }: {
    message: string;
    innerException?: unknown;
    stackTrace?: string;
    errorCode?: string;
    errorDescription?: string;
  }) {
    super(message);
    this.name = 'AuthException';
    this.message = message;
    this.innerException = innerException;
    this.stackTrace = stackTrace;
    this.errorCode = errorCode;
    this.errorDescription = errorDescription;
  }
}
import {
  AuthenticationService,
  ConfigUserProvider,
  VerificationService,
  OidcSettings,
} from "cidaas-javascript-sdk";

export class CidaasService {
  cidaasConfigUserProvider: ConfigUserProvider;
  authenticationService: AuthenticationService;
  verificationService: VerificationService;
  options: OidcSettings = {
    authority: "https://abena-prod.cidaas.eu/",
    client_id: "c3ba5ec1-f505-4806-81b9-8ee68cc11086",
    redirect_uri: "https://abenacidaaspoc.ahamatic.com/callback",
    post_logout_redirect_uri: "https://abenacidaaspoc.ahamatic.com/logout",
    scope: "openid email profile offline_access dk-cpr", // theory don't need 
  };

  constructor() {
    // init ConfigUserProvider
    this.cidaasConfigUserProvider = new ConfigUserProvider(this.options);
    // init authentication module
    this.authenticationService = new AuthenticationService(
      this.cidaasConfigUserProvider
    );
    // init verification module
    this.verificationService = new VerificationService(
      this.cidaasConfigUserProvider
    );
  }

  // get authentication module
  getAuthentication() {
    return this.authenticationService;
  }

  // get verification module
  getVerificationService() {
    return this.verificationService;
  }
}

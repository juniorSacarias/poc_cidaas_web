"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CidaasService } from "../init-cidaas";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const sdk = new CidaasService();
    const authenticationSrv = sdk.getAuthentication();

    authenticationSrv
      .loginCallback()
      .then((response) => {
        localStorage.setItem("response", JSON.stringify(response));
        console.log(response);
        router.push("/dashboard");
      })
      .catch((error) => {
        console.error("callback failed", error);
      });
  }, []);

  return <div>Processing login...</div>;
}

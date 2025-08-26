"use client";

import { useRouter } from "next/navigation";
import { CidaasService } from "./init-cidaas";

export default function Home() {
  const router = useRouter();

  const signInWithRedirect = () => {
    const sdk = new CidaasService();
    const authenticationSrv = sdk.getAuthentication();
    authenticationSrv.loginWithBrowser();
  };

  const signInWithPopup = async () => {
    const sdk = new CidaasService();
    const authenticationSrv = sdk.getAuthentication();
    const response = await authenticationSrv.popupSignIn();
    localStorage.setItem("response", JSON.stringify(response));
    console.log(response);
    router.push("/dashboard");
  };

  return (
    <div className="flex flex-col h-screen items-center justify-center bg-gray-900 text-white">
      <h1 className="text-4xl font-bold">Abena Cidaas PoC</h1>
      <br />
      <button
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        onClick={signInWithRedirect}
      >
        Sign In with Redirect
      </button>
      <br />
      <button
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        onClick={signInWithPopup}
      >
        Sign In with Popup
      </button>
    </div>
  );
}

import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import NavBar from "./components/NavBar";
import { Toaster } from "./components/ui/sonner";
import { useHealthCheck } from "./hooks/useHealthCheck";
import AuthPage from "./pages/auth/AuthPage";
import Community from "./pages/Community";
import Home from "./pages/Home";
import MyProjects from "./pages/MyProjects";
import Preview from "./pages/Preview";
import Projects from "./pages/Projects";
import Prompt from "./pages/Prompt";
import SettingsPage from "./pages/SettingsPage";
import View from "./pages/View";

const App = () => {
  const { pathname, hash } = useLocation();
  useHealthCheck();

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    requestAnimationFrame(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [pathname, hash]);

  const hideNavBar =
    (pathname.startsWith("/projects/") && pathname !== "/projects") ||
    pathname.startsWith("/view/") ||
    pathname.startsWith("/preview/");

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-background text-foreground">
      <Toaster />
      {!hideNavBar ? <NavBar /> : null}
      <main className={`flex-1 ${hideNavBar ? "pt-0" : "pt-20"}`}>
        <Routes>
          <Route path={"/"} element={<Home />} />
          <Route path={"/prompt"} element={<Prompt />} />
          <Route path={"/projects/:projectId"} element={<Projects />} />
          <Route path={"/projects"} element={<MyProjects />} />
          <Route path={"/preview/:projectId"} element={<Preview />} />
          <Route
            path={"/preview/:projectId/:versionId"}
            element={<Preview />}
          />
          <Route path={"/community"} element={<Community />} />
          <Route path={"/view/:projectId"} element={<View />} />
          <Route path="/auth/:pathname" element={<AuthPage />} />
          <Route path="/account/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;

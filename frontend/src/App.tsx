import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/unposted/Home";
import Processing from "./pages/unposted/Processing";
import Reflection from "./pages/unposted/Reflection";
import Tomorrow from "./pages/unposted/Tomorrow";
import History from "./pages/unposted/History";
import Insights from "./pages/unposted/Insights";
import Support from "./pages/unposted/Support";
import Settings from "./pages/unposted/Settings";
import NotFound from "./pages/unposted/NotFound";
import Reminder from "./pages/unposted/Reminder";
import { Sidebar } from "./components/Sidebar";
import Achievements from "./pages/unposted/Achievements";
import { ReminderProvider } from "./context/remainderContext";
import { ThemeProvider } from "./context/themeContext";
import ArreHome from "./pages/arre/ArreHome";
import ArrePods from "./pages/arre/ArrePods";
import ArreClubs from "./pages/arre/ArreClubs";
import ArreProfile from "./pages/arre/ArreProfile";
import ArrePlaceHolder from "./pages/arre/ArrePlaceHolder";
import { ScrollToTop } from "./components/ScrollToTop";
 
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <ReminderProvider>
        <TooltipProvider>
          <Sonner richColors theme="light" />
          <BrowserRouter>
            <ScrollToTop />
            <div className="flex min-h-screen bg-background">
              {/* Sidebar */}
              <Sidebar />

              {/* Main Content Area */}
              <main
                className="
              flex-1 
              md:ml-64             
              pt-12 pb-16 md:pt-0 md:pb-0  
              transition-all
            "
              >
                <Routes>

                  {/* ARRE PAGES */}
                  <Route path="/" element={<ArrePlaceHolder />} />
                  <Route path="/pods" element={<ArrePlaceHolder />} />
                  <Route path="/clubs" element={<ArrePlaceHolder />} />
                  <Route path="/profile" element={<ArrePlaceHolder />} />

                  <Route path="/home" element={<Home />} />
                  <Route path="/test" element={<Home />} />
                  <Route path="/processing" element={<Processing />} />
                  <Route path="/reflection" element={<Reflection />} />
                  <Route path="/tomorrow" element={<Tomorrow />} />
                  <Route path="/reminder" element={<Reminder />} />
                  <Route path="/history" element={<History />} />
                  <Route path="/insights" element={<Insights />} />
                  <Route path="/support" element={<Support />} />
                  <Route path="/achievements" element={<Achievements />} />

                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
            </div>
          </BrowserRouter>
        </TooltipProvider>
      </ReminderProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;

import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { BottomNav } from "@/components/BottomNav";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Jobs from "@/pages/Jobs";
import Training from "@/pages/Training";
import Mentors from "@/pages/Mentors";
import Messages from "@/pages/Messages";
import Communities from "@/pages/Communities";
import Profile from "@/pages/Profile";
import KnowledgeBase from "@/pages/KnowledgeBase";
import Partners from "@/pages/Partners";
import Friends from "@/pages/Friends";
import About from "@/pages/About";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  // Show landing page while loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route component={Landing} />
      </Switch>
    );
  }

  // Show authenticated routes with bottom navigation
  return (
    <>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/training" component={Training} />
        <Route path="/mentors" component={Mentors} />
        <Route path="/knowledge" component={KnowledgeBase} />
        <Route path="/partners" component={Partners} />
        <Route path="/messages" component={Messages} />
        <Route path="/communities" component={Communities} />
        <Route path="/friends" component={Friends} />
        <Route path="/about" component={About} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
      <BottomNav />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

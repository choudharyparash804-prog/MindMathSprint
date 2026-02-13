import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Stats from "@/pages/Stats";
import Learn from "@/pages/Learn";
import Settings from "@/pages/Settings";
import PlayConfig from "@/pages/PlayConfig";
import PlayRun from "@/pages/PlayRun";
import { ThemeProvider } from "next-themes";
import { HelmetProvider } from "react-helmet-async";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />

      {/* Config screens */}
      <Route path="/play/practice">
        {() => <PlayConfig mode="practice" />}
      </Route>
      <Route path="/play/daily">
        {() => <PlayConfig mode="daily_challenge" />}
      </Route>
      <Route path="/play/speed">
        {() => <PlayConfig mode="speed_test" />}
      </Route>
      <Route path="/play/topic">
        {() => <PlayConfig mode="topic_practice" />}
      </Route>

      {/* Run screens */}
      <Route path="/play/run/practice">
        {() => <PlayRun mode="practice" />}
      </Route>
      <Route path="/play/run/daily_challenge">
        {() => <PlayRun mode="daily_challenge" />}
      </Route>
      <Route path="/play/run/speed_test">
        {() => <PlayRun mode="speed_test" />}
      </Route>
      <Route path="/play/run/topic_practice">
        {() => <PlayRun mode="topic_practice" />}
      </Route>

      {/* Friendly aliases (used by ModeCard buttons) */}
      <Route path="/play/run/daily">
        {() => <PlayRun mode="daily_challenge" />}
      </Route>
      <Route path="/play/run/speed">
        {() => <PlayRun mode="speed_test" />}
      </Route>
      <Route path="/play/run/topic">
        {() => <PlayRun mode="topic_practice" />}
      </Route>

      {/* Content */}
      <Route path="/stats" component={Stats} />
      <Route path="/learn" component={Learn} />
      <Route path="/settings" component={Settings} />

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;

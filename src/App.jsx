import { useState } from "react";
import LandingPage from "./pages/LandingPage";
import MatchMember from "./pages/MatchMember";
import GuessFamily from "./pages/GuessFamily";

function App() {
  const [mode, setMode] = useState(null);

  if (!mode) {
    return <LandingPage onSelectMode={setMode} />;
  }

  if (mode === "match") {
    return <MatchMember onHome={() => setMode(null)} />;
  }

  if (mode === "family") {
    return <GuessFamily onHome={() => setMode(null)} />;
  }

  return null;
}

export default App;

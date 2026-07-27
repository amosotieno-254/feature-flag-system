import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import FlagList from "./components/FlagList";
import FlagDetail from "./components/FlagDetail";
import FlagCreateForm from "./components/FlagCreateForm";

function App() {
  return (
    <BrowserRouter>
      <div style={{ padding: "1rem" }}>
        <nav>
          <Link to="/">All Flags</Link> | <Link to="/create">Create Flag</Link>
        </nav>
        <Routes>
          <Route path="/" element={<FlagList />} />
          <Route path="/create" element={<FlagCreateForm />} />
          <Route path="/flag/:key" element={<FlagDetail />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;

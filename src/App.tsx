import { BrowserRouter, Routes, Route } from "react-router-dom";
import KeybindOverlay from "@/components/KeybindOverlay";
import Index from "@/pages/Index";
import Projects from "@/pages/Projects";
import Blog from "@/pages/Blog";
import Personal from "@/pages/Personal";
import NotFound from "@/pages/NotFound";

const App = () => (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <KeybindOverlay />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/blog" element={<Blog />} />
        
        <Route path="/personal" element={<Personal />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
);

export default App;

import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";

const NotFound = () => (
  <div className="min-h-screen bg-background flex flex-col">
    <Helmet>
      <title>404 | vyrx</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    <NavBar />
    <main className="flex-1 flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-foreground mb-2">404</h1>
        <p className="text-sm text-muted-foreground">This page doesn't exist.</p>
      </div>
    </main>
    <Footer />
  </div>
);

export default NotFound;

import { Link } from "react-router-dom";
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
        <p className="text-terminal text-xs mb-2">$ cd /???</p>
        <h1 className="text-4xl font-bold text-foreground mb-2">404</h1>
        <p className="text-sm text-muted-foreground mb-6">
          no such file or directory
        </p>
        <Link
          to="/"
          className="text-xs text-terminal hover:underline transition-colors duration-150"
        >
          cd ~
        </Link>
      </div>
    </main>
    <Footer />
  </div>
);

export default NotFound;

import { BottomNav } from "./components/BottomNav";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";

export function App() {
  return (
    <div theme="miamakes" class="mm-app">
      <a class="mm-skip" href="#page-content">
        Skip to content
      </a>
      <Header />
      <main id="page-content" class="mm-main" tabindex="-1"></main>
      <Footer />
      <BottomNav />
    </div>
  );
}

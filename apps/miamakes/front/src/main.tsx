import "@citrusworx/juiceui/styles";
import "./generated/miamakes-theme.css";
import { mount } from "@citrusworx/sigjs";
import { App } from "./App";
import { loadSession } from "./auth/session";
import { RequireAuth } from "./components/RequireAuth";
import { Category } from "./pages/Category";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { NotFound } from "./pages/NotFound";
import { RecipeDetail } from "./pages/RecipeDetail";
import { RecipeForm } from "./pages/RecipeForm";
import { Recipes } from "./pages/Recipes";
import { Register } from "./pages/Register";
import { router } from "./router";
import "./styles.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("MiaMakes root element was not found.");
}

mount(<App />, root);
void loadSession();

router
  .set("/", () => <Home />)
  .set("/login", () => <Login />)
  .set("/register", () => <Register />)
  .set("/recipes", () => (
    <RequireAuth>
      {() => <Recipes />}
    </RequireAuth>
  ))
  .set("/recipes/new", () => (
    <RequireAuth>
      {() => <RecipeForm />}
    </RequireAuth>
  ))
  .set("/recipes/category/:category", (params) => (
    <RequireAuth>
      {() => <Category category={params.category ?? ""} />}
    </RequireAuth>
  ))
  .set("/recipes/:slug/edit", (params) => (
    <RequireAuth>
      {() => <RecipeForm slug={params.slug} />}
    </RequireAuth>
  ))
  .set("/recipes/:slug", (params) => (
    <RequireAuth>
      {() => <RecipeDetail slug={params.slug ?? ""} />}
    </RequireAuth>
  ))
  .set("*", () => <NotFound />);

router.start();

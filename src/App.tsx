import { createBrowserRouter, Outlet, redirect, RouterProvider } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Home from "./pages/Home";
import loadBody from "virtual:portfolio-body-loaders";
import { PersonaProvider } from "./context/PersonaContext";

async function readBody(collection: "blogs" | "projects", slug: string | undefined) {
  const load = slug && loadBody[`${collection}/${slug}`];
  return load ? (await load()).default : null;
}

function RouteLoading() {
  return <p className="p-6 font-mono text-sm github-muted" role="status">Loading portfolio…</p>;
}

const router = createBrowserRouter([
  {
    HydrateFallback: RouteLoading,
    element: (
      <PersonaProvider>
        <Outlet />
      </PersonaProvider>
    ),
    children: [
      {
        path: "/",
        element: <Home />,
        loader: ({ request }) => {
          const persona = new URL(request.url).searchParams.get("persona");
          return persona === "rocket" || persona === "rocket-puncher" ? redirect("/rocket-puncher") : null;
        },
      },
      { path: "/rocket-puncher", lazy: async () => ({ Component: (await import("./pages/RocketPuncher")).default }) },
      { path: "/rocket-puncher/ship", loader: () => redirect("/rocket-puncher") },
      {
        path: "/blogs/:slug",
        loader: ({ params }) => readBody("blogs", params.slug),
        lazy: async () => ({ Component: (await import("./components/BlogPostPage")).default }),
      },
      {
        path: "/projects/:slug",
        loader: ({ params }) => readBody("projects", params.slug),
        lazy: async () => ({ Component: (await import("./components/ProjectPage")).default }),
      },
      { path: "/art-gallery", lazy: async () => ({ Component: (await import("./components/ArtGalleryPage")).default }) },
      { path: "/studio", lazy: async () => ({ Component: (await import("./pages/Studio")).default }) },
    ],
  },
]);

export default function App() {
  return <MotionConfig reducedMotion="user"><RouterProvider router={router} /></MotionConfig>;
}

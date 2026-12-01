import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import Home from "./pages/Home";
import BlogPostPage from "./components/BlogPostPage";
import ProjectPage from "./components/ProjectPage";
import ArtGalleryPage from "./components/ArtGalleryPage";
import Studio from "./pages/Studio";
import { PersonaProvider } from "./context/PersonaContext";

const router = createBrowserRouter([
  {
    element: (
      <PersonaProvider>
        <Outlet />
      </PersonaProvider>
    ),
    children: [
      { path: "/", element: <Home /> },
      { path: "/blogs/:slug", element: <BlogPostPage /> },
      { path: "/projects/:slug", element: <ProjectPage /> },
      { path: "/art-gallery", element: <ArtGalleryPage /> },
      { path: "/studio", element: <Studio /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}

import { Route, Routes } from "react-router-dom";

import Home from "./pages/home/page";
import Post from "./pages/post/page";
import Login from "./pages/auth/login";
import Saved from "./pages/saved/page";
import Layout from "./pages/layout/page";
import Author from "./pages/author/page";
import Editor from "./pages/editor/page";
import Logout from "./pages/auth/logout";
import Account from "./pages/account/page";
import Explore from "./pages/explore/page";
import Register from "./pages/auth/register";
import NotFound from "./pages/not-found/page";
import Dashboard from "./pages/dashboard/page";
import EditProfile from "./pages/account/edit-profile";
import RequireAuth from "./components/layout/require-auth";
import ChangePassword from "./pages/account/change-password";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/logout" element={<Logout />} />

      <Route element={<RequireAuth />}>
        <Route path="/write" element={<Editor />} />
        <Route path="/write/:slug" element={<Editor />} />
      </Route>

      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/account" element={<Account />} />
        <Route path="/authors/:username" element={<Author />} />

        <Route element={<RequireAuth />}>
          <Route path="/saved" element={<Saved />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/account/profile" element={<EditProfile />} />
          <Route path="/account/password" element={<ChangePassword />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<Layout showTabs={false} />}>
        <Route path="/posts/:slug" element={<Post />} />
      </Route>
    </Routes>
  );
}

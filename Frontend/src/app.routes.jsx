import { createBrowserRouter } from "react-router";
import Login from "./Features/auth/pages/login";
import Register from "./Features/auth/pages/register";



export const router = createBrowserRouter([
    {
        path: "/login",
        element: <Login />
    },
    {   path: "/register",
        element: <Register />
    }
])
import { createBrowserRouter } from "react-router-dom";
import Login from "./views/Login";
import Signup from "./views/Signup"; 
import VerifyEmail from "./views/VerifyEmail";        
import ForgotPassword from "./views/ForgotPassword";
import ResetPassword from "./views/ResetPassword";  
import Dashboard from "./views/Dashboard";
import GuestLayout from "./components/GuestLayout";
import DefaultLayout from "./components/DefaultLayout";
import BoardView from "./views/BoardView";
import ProfileView from "./views/ProfileView";
import ActivityLogs from "./views/ActivityLogs";

const router = createBrowserRouter([
  {
    path: '/',
    element: <DefaultLayout />,
    children: [
      {
        path: '/',
        element: <Dashboard />
      },
      {
        path: '/dashboard',
        element: <Dashboard />
      },
      {
        path: '/projects/:id',
        element: <BoardView />
      },
      {
          path: '/profile',
          element: <ProfileView />
      },
      {
          path: '/activity-logs',
          element: <ActivityLogs />
      }
    ]
  },
  {
    path: '/',
    element: <GuestLayout />,
    children: [
      {
        path: '/login',
        element: <Login />
      },
      {
        path: '/signup',
        element: <Signup />
      },
      {
        path: '/verify-email',
        element: <VerifyEmail />
      },
      {
        path: '/forgot-password',
        element: <ForgotPassword />
      },
      {
        path: '/password-reset/:token', // Ito yung link galing sa email
        element: <ResetPassword />
      }
    ]
  },
]);

export default router;
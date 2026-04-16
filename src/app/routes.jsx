import { lazy } from "react";
import { Navigate } from "react-router-dom";

import ParcLayout from "./components/ParcLayout/ParcLayout";
import DefaultDashboard from "./views/dashboard/DefaultDashboard";
import Led_template from "./components/Electronics/IOT-LAB/LED/Led_template";
import LEDBtn_template from "./components/Electronics/IOT-LAB/LED-BTN/LEDBtn_template";
import INVC_template from "./components/Electronics/Analog-Electronics/Inverting_Comparator/INVC_template";
import Dashboard from "./components/Computer_Science/Dashboard";

const Dummy1 = () => <div style={{textAlign: 'center', marginTop: '20vh', fontSize: 32}}>Dummy Page 1</div>;
const Dummy2 = () => <div style={{textAlign: 'center', marginTop: '20vh', fontSize: 32}}>Dummy Page 2</div>;

const routes = [
  { path: "/", element: <Navigate to="dashboard/default" /> },
  {
    element: <ParcLayout />,
    children: [
      { path: "/dashboard/default", element: <DefaultDashboard /> },
      { path: "/led", element: <Led_template /> },
      { path: "/LEDBtn", element: <LEDBtn_template /> },
      { path: "/inverting-comparator", element: <INVC_template /> },

      { path: "/c/exp1", element: <Dashboard /> },
      { path: "/c/exp2", element: <Dashboard /> },
      { path: "/c/exp3", element: <Dashboard /> },

      { path: "/cpp/exp1", element: <Dashboard /> },
      { path: "/cpp/exp2", element: <Dashboard /> },
      { path: "/cpp/exp3", element: <Dashboard /> },

      { path: "/java/exp1", element: <Dashboard /> },
      { path: "/java/exp2", element: <Dashboard /> },
      { path: "/java/exp3", element: <Dashboard /> },

      { path: "/python/exp1", element: <Dashboard /> },
      { path: "/python/exp2", element: <Dashboard /> },
      { path: "/python/exp3", element: <Dashboard /> }
    ]
  }
];

export default routes;

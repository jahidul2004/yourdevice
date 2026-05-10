import { createRoutesFromElements, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import System from "../pages/System";
import Processor from "../pages/Processor";
import Memory from "../pages/Memory";
import Network from "../pages/Network";
import Storage from "../pages/Storage";
import UserEnv from "../pages/UserEnv";
import DisplayAndBattery from "../pages/DisplayAndBattery";

const routes = createRoutesFromElements(
  <Route path="/" element={<MainLayout />}>
    <Route index element={<System />} />
    <Route path="processor" element={<Processor />} />
    <Route path="memory" element={<Memory />} />
    <Route path="network" element={<Network />} />
    <Route path="storage" element={<Storage />} />
    <Route path="userenv" element={<UserEnv />} />
    <Route path="displayandbattery" element={<DisplayAndBattery />} />
  </Route>,
);

export default routes;

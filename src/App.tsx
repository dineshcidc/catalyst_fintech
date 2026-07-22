import { Navigate, Route, Routes } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import Home from "@/pages/Home";
import Page1 from "@/pages/Page1";
import Page2 from "@/pages/Page2";
import Page3 from "@/pages/Page3";
import Task11 from "@/Task/Task1/task1.1";
import Task12 from "@/Task/Task1/task1.2";
import Task13 from "@/Task/Task1/task1.3";

/** Route table for the portal. Add real-time flows here as new routes. */
export default function App() {
  return (
    <Routes>
      <Route path={ROUTES.home} element={<Home />} />
      <Route path={ROUTES.page1} element={<Page1 />} />
      <Route path={ROUTES.page2} element={<Page2 />} />
      <Route path={ROUTES.page3} element={<Page3 />} />
      <Route path={ROUTES.task1_1} element={<Task11 />} />
      <Route path={ROUTES.task1_2} element={<Task12 />} />
      <Route path={ROUTES.task1_3} element={<Task13 />} />
      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}

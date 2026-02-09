// 1. Router Provider - 提供路由功能
import { RouterProvider } from "react-router";
import { router } from "./router";
import "./assets/style.css"

// 3. 應用程式入口
function App(){
    return(<>
        <RouterProvider router={router}>
        </RouterProvider>
    </>)
}
export default App;
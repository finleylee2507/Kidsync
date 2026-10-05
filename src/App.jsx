import React from "react";
import {BrowserRouter} from "react-router-dom";
import {ToastContainer} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ErrorBoundary from "./components/ErrorBoundary";
import {SessionProvider} from "./context/SessionProvider";
import AppRoutes from "./routes/AppRoutes";

const App = () => (
    <ErrorBoundary>
        <BrowserRouter>
            <SessionProvider>
                <ToastContainer position="top-right" autoClose={2000}/>
                <AppRoutes/>
            </SessionProvider>
        </BrowserRouter>
    </ErrorBoundary>
);

export default App;

import React from "react";
import {Route, Routes} from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import {paths} from "./paths";
import SignInPage from "../pages/SignInPage";
import SignUpPage from "../pages/SignUpPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import AccountSetupPage from "../pages/AccountSetupPage";
import ProfileSettingsPage from "../pages/ProfileSettingsPage";
import HomePage from "../pages/HomePage";
import DependentsPage from "../pages/DependentsPage";
import ClientsPage from "../pages/ClientsPage";
import CreateDependentPage from "../pages/CreateDependentPage";
import EditDependentPage from "../pages/EditDependentPage";
import DependentDetailsPage from "../pages/DependentDetailsPage";
import ClientDetailsPage from "../pages/ClientDetailsPage";
import NotFoundPage from "../pages/NotFoundPage";

const AppRoutes = () => (
    <Routes>
        <Route path={paths.signIn} element={<SignInPage/>}/>
        <Route path={paths.signUp} element={<SignUpPage/>}/>
        <Route path={paths.resetPassword} element={<ResetPasswordPage/>}/>
        <Route element={<ProtectedRoute allowIncompleteProfile/>}>
            <Route path={paths.accountSetup} element={<AccountSetupPage/>}/>
        </Route>
        <Route element={<ProtectedRoute/>}>
            <Route element={<AppLayout/>}>
                <Route path={paths.profileSettings} element={<ProfileSettingsPage/>}/>
                <Route path={paths.home} element={<HomePage/>}/>
                <Route path={paths.dependents} element={<DependentsPage/>}/>
                <Route path={paths.clients} element={<ClientsPage/>}/>
                <Route path={paths.createDependent} element={<CreateDependentPage/>}/>
                <Route path="/dependents/:dependentId" element={<DependentDetailsPage/>}/>
                <Route path="/dependents/:dependentId/edit" element={<EditDependentPage/>}/>
                <Route path="/clients/:dependentId" element={<ClientDetailsPage/>}/>
            </Route>
        </Route>
        <Route path="*" element={<NotFoundPage/>}/>
    </Routes>
);

export default AppRoutes;

import React from "react";
import {Route, Routes} from "react-router-dom";
import AppLayout from "../components/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import {paths} from "./paths";
import SignInPage from "../pages/SignInPage";
import SignUpPage from "../pages/SignUpPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import AccountSetupPage from "../pages/AccountSetupPage";
import ProfileSettingsPage from "../pages/ProfileSettingsPage";
import HomePage from "../pages/HomePage";
import MyChildrenPage from "../pages/MyChildrenPage";
import SharedWithMePage from "../pages/SharedWithMePage";
import AddChildPage from "../pages/AddChildPage";
import EditChildPage from "../pages/EditChildPage";
import MyChildPage from "../pages/MyChildPage";
import SharedChildPage from "../pages/SharedChildPage";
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
                <Route path={paths.dependents} element={<MyChildrenPage/>}/>
                <Route path={paths.clients} element={<SharedWithMePage/>}/>
                <Route path={paths.createDependent} element={<AddChildPage/>}/>
                <Route path="/dependents/:dependentId" element={<MyChildPage/>}/>
                <Route path="/dependents/:dependentId/edit" element={<EditChildPage/>}/>
                <Route path="/clients/:dependentId" element={<SharedChildPage/>}/>
            </Route>
        </Route>
        <Route path="*" element={<NotFoundPage/>}/>
    </Routes>
);

export default AppRoutes;

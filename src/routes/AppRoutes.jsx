import React from "react";
import {Navigate, Route, Routes, useLocation} from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import {paths, profileUnavailableState} from "./paths";
import {isDependentRecord} from "../features/dependents/model/record";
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

// Old URLs are routing behavior, not an old component/import layer.
const LegacyProfileRedirect = ({kind}) => {
    const {state} = useLocation();
    const clientView = kind === "client";
    const record = clientView ? state?.client : state;
    const validPermissions = !clientView || Array.isArray(state?.permissions ?? []);
    if (!isDependentRecord(record) || !validPermissions) {
        return <Navigate to={clientView ? paths.clients : paths.dependents}
            replace state={profileUnavailableState}/>;
    }

    let destination = clientView ? paths.client(record.id) : paths.dependent(record.id);
    if (kind === "edit") {
        destination = paths.editDependent(record.id);
    } else if (clientView && state.showEmergency) {
        destination += "?view=emergency";
    }

    return <Navigate to={destination} replace/>;
};

const AppRoutes = () => (
    <Routes>
        <Route path={paths.signIn} element={<SignInPage/>}/>
        <Route path={paths.signUp} element={<SignUpPage/>}/>
        <Route path={paths.resetPassword} element={<ResetPasswordPage/>}/>
        <Route element={<ProtectedRoute allowIncompleteProfile/>}>
            <Route path={paths.accountSetup} element={<AccountSetupPage/>}/>
        </Route>
        <Route element={<ProtectedRoute/>}>
            <Route path={paths.profileSettings} element={<ProfileSettingsPage/>}/>
            <Route element={<AppLayout/>}>
                <Route path={paths.home} element={<HomePage/>}/>
                <Route path={paths.dependents} element={<DependentsPage/>}/>
                <Route path={paths.clients} element={<ClientsPage/>}/>
                <Route path={paths.createDependent} element={<CreateDependentPage/>}/>
                <Route path="/dependents/:dependentId" element={<DependentDetailsPage/>}/>
                <Route path="/dependents/:dependentId/edit" element={<EditDependentPage/>}/>
                <Route path="/clients/:dependentId" element={<ClientDetailsPage/>}/>
                <Route path="/view-dependent" element={<LegacyProfileRedirect kind="owner"/>}/>
                <Route path="/view-information" element={<LegacyProfileRedirect kind="client"/>}/>
                <Route path="/edit-dependents-profile" element={<LegacyProfileRedirect kind="edit"/>}/>
            </Route>
        </Route>
        <Route path="*" element={<NotFoundPage/>}/>
    </Routes>
);

export default AppRoutes;

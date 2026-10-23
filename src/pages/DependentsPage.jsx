import React, {useState} from "react";
import {Button, Container} from "@mantine/core";
import {useLocation, useNavigate} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import RouteNotice from "../components/RouteNotice";
import DependentsList from "../features/dependents/components/DependentsList";
import DeleteDependentDialog from "../features/dependents/components/DeleteDependentDialog";
import GrantAccessDialog from "../features/sharing/components/GrantAccessDialog";
import ManageAccessDialog from "../features/sharing/components/ManageAccessDialog";
import {useDependentRecords} from "../features/dependents/hooks/useDependentRecords";
import {selectOwnedDependentIDs} from "../features/dependents/model/selectors";
import {useDeleteDependent} from "../features/dependents/hooks/useDeleteDependent";
import {useDbData} from "../hooks/useDbData";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";
import styles from "./DependentsPage.module.css";

const DependentsPage = () => {
    const {profile} = useSession();
    const {records, loading, error} = useDependentRecords();
    const [emailToID, emailToIDError] = useDbData("/emailToID");
    const notice = useLocation().state?.routeNotice;
    const navigate = useNavigate();
    const {remove, isDeleting} = useDeleteDependent();

    // `action` is "delete", "manage", "share", or null when no dialog is open.
    const [selection, setSelection] = useState({id: null, action: null});
    const selected = records?.[selection.id];
    const dependents = selectOwnedDependentIDs(profile, records).map((id) => records[id]);

    const openDialog = (action) => (id) => {
        setSelection({id, action});
    };

    // Keep the id so the dialog can play its closing animation.
    const closeDialog = () => {
        setSelection((current) => ({...current, action: null}));
    };

    const confirmDelete = async () => {
        if (await remove(selected)) {
            closeDialog();
        }
    };

    return (
        <AsyncContent loading={loading || emailToID === undefined} error={error || emailToIDError}>
            <Container fluid sx={{backgroundColor: dependents.length ? "#EEE1C4" : "#e7e5f4",
                height: "100%", minHeight: "100vh"}}>
                <RouteNotice message={notice}/>
                <Container pt={30}>
                    <Button fullWidth className={styles.button} onClick={() => navigate(paths.createDependent)}>
                        <div className={styles.label}>Add Dependent</div>
                    </Button>
                </Container>
                <DependentsList
                    dependents={dependents}
                    onRequestShare={openDialog("share")}
                    onRequestManageAccess={openDialog("manage")}
                    onRequestDelete={openDialog("delete")}
                />

                {selected && (
                    <>
                        <DeleteDependentDialog
                            dependent={selected}
                            opened={selection.action === "delete"}
                            isDeleting={isDeleting}
                            onClose={closeDialog}
                            onConfirm={confirmDelete}
                        />
                        <ManageAccessDialog
                            dependent={selected}
                            opened={selection.action === "manage"}
                            onClose={closeDialog}
                        />
                        <GrantAccessDialog
                            dependent={selected}
                            emailToID={emailToID}
                            opened={selection.action === "share"}
                            onClose={closeDialog}
                        />
                    </>
                )}
            </Container>
        </AsyncContent>
    );
};

export default DependentsPage;

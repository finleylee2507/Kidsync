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
import {useEmailLookup} from "../features/sharing/hooks/useEmailLookup";
import {selectOwnedDependentIDs} from "../features/dependents/model/selectors";
import useDeleteDependent from "../features/dependents/hooks/useDeleteDependent";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";
import styles from "./DependentsPage.module.css";

// Cross-feature UI coordination only: select the child and the requested dialog.
const DependentsPage = () => {
    const {user, profile, allUsers} = useSession();
    const {records, loading, error} = useDependentRecords();
    const lookup = useEmailLookup();
    const notice = useLocation().state?.routeNotice;
    const navigate = useNavigate();
    const [selection, setSelection] = useState(null);
    const {deleteById, isDeleting} = useDeleteDependent({user, allUsers, allDependents: records});
    const dependents = selectOwnedDependentIDs(profile, records).map((id) => records[id]);
    // Dialogs close on their own if the chosen child is deleted elsewhere while they are open.
    const selected = records?.[selection?.id];

    const request = (action) => (id) => {
        const basic = records[id].basic;
        setSelection({action, id, name: `${basic.firstName} ${basic.lastName}`});
    };
    const close = () => {
        if (!isDeleting) {
            setSelection(null);
        }
    };
    const confirmDelete = async () => {
        const succeeded = await deleteById(selection.id);
        if (succeeded) {
            setSelection(null);
        }
    };

    return (
        <AsyncContent loading={loading || lookup.loading} error={error || lookup.error}>
            <Container fluid sx={{backgroundColor: dependents.length ? "#EEE1C4" : "#e7e5f4",
                height: "100%", minHeight: "100vh"}}>
                <RouteNotice message={notice}/>
                <Container pt={30}>
                    <Button fullWidth className={styles.button} onClick={() => navigate(paths.createDependent)}>
                        <div className={styles.label}>Add Dependent</div>
                    </Button>
                </Container>
                <DependentsList dependents={dependents} hrefFor={paths.dependent} editHrefFor={paths.editDependent}
                    onRequestShare={request("share")} onRequestManageAccess={request("manage")}
                    onRequestDelete={request("delete")}/>
                <DeleteDependentDialog name={selection?.name} opened={selection?.action === "delete" && Boolean(selected)}
                    pending={isDeleting} onCancel={close} onConfirm={confirmDelete}/>
                <ManageAccessDialog allUsers={allUsers} dependent={selected || null}
                    isOpen={selection?.action === "manage"} handleModalState={close}/>
                <GrantAccessDialog user={user} allUsers={allUsers} allDependents={records}
                    emailToIDMapping={lookup.mapping} dependentID={selection?.id} dependentName={selection?.name}
                    isOpen={selection?.action === "share" && Boolean(selected)} handleModalState={close}/>
            </Container>
        </AsyncContent>
    );
};

export default DependentsPage;

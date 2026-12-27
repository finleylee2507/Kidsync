import React, {useState} from "react";
import {Button} from "@mantine/core";
import {useLocation, useNavigate} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import RouteNotice from "../components/RouteNotice";
import SectionHeading from "../components/SectionHeading";
import MyChildrenList from "../components/MyChildrenList";
import DeleteChildDialog from "../components/DeleteChildDialog";
import GrantAccessDialog from "../components/GrantAccessDialog";
import ManageAccessDialog from "../components/ManageAccessDialog";
import {useMyChildren} from "../hooks/useMyChildren";
import {selectMyChildIDs} from "../helpers/childSelectors";
import {useDeleteChild} from "../hooks/useDeleteChild";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";

const MyChildrenPage = () => {
    const {profile} = useSession();
    const {records, loading} = useMyChildren(profile);
    const notice = useLocation().state?.routeNotice;
    const navigate = useNavigate();
    const {remove, isDeleting} = useDeleteChild();

    // `action` is "delete", "manage", "share", or null when no dialog is open.
    const [selection, setSelection] = useState({id: null, action: null});
    const selected = records[selection.id];
    const dependents = selectMyChildIDs(profile, records).map((id) => records[id]);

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
        <AsyncContent loading={loading}>
            <RouteNotice message={notice}/>
            <SectionHeading
                action={<Button onClick={() => navigate(paths.createDependent)}>Add Child</Button>}
            >
                My Children
            </SectionHeading>
            <MyChildrenList
                dependents={dependents}
                onRequestShare={openDialog("share")}
                onRequestManageAccess={openDialog("manage")}
                onRequestDelete={openDialog("delete")}
            />

            {selected && (
                <>
                    <DeleteChildDialog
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
                        opened={selection.action === "share"}
                        onClose={closeDialog}
                    />
                </>
            )}
        </AsyncContent>
    );
};

export default MyChildrenPage;

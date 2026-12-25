import React from "react";
import CardGrid from "../../../components/CardGrid";
import EmptyState from "../../../components/EmptyState";
import DependentCard from "./DependentCard";
import emptyState from "../../../assets/images/empty_state1.png";

const DependentsList = ({dependents, onRequestShare, onRequestManageAccess, onRequestDelete}) => {
    if (dependents.length === 0) {
        return (
            <EmptyState
                image={emptyState}
                title="No children yet"
                text="Add a child to keep their care details in one place."
            />
        );
    }

    return (
        <CardGrid>
            {dependents.map((dependent) => (
                <DependentCard
                    key={dependent.id}
                    dependent={dependent}
                    onRequestShare={onRequestShare}
                    onRequestManageAccess={onRequestManageAccess}
                    onRequestDelete={onRequestDelete}
                />
            ))}
        </CardGrid>
    );
};

export default DependentsList;

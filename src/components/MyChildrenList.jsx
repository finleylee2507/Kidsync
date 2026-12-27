import React from "react";
import CardGrid from "./CardGrid";
import EmptyState from "./EmptyState";
import MyChildCard from "./MyChildCard";
import emptyState from "../assets/images/empty_state1.png";

const MyChildrenList = ({dependents, onRequestShare, onRequestManageAccess, onRequestDelete}) => {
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
                <MyChildCard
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

export default MyChildrenList;

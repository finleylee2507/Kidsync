import {useEffect, useState} from "react";
import {getAccountTask, startNeededTask} from "../model/accountTasks";

// After sign-in, creates the user's profile or saves their new sign-in provider, if needed.
// `sync` is null when nothing was needed. Its status is "pending", "success", "failed" or "missing-email".
export const useAccountSync = ({user, profile, isReady}) => {
    const [latestSync, setLatestSync] = useState(null);
    const sync = latestSync?.user === user ? latestSync : null;

    // Pick up a write that's already running (e.g. after a remount).
    const runningTask = isReady ? getAccountTask(user.uid) : null;
    const pendingTask = sync?.status === "pending" ? sync.task : runningTask;

    useEffect(() => {
        if (!user) {
            setLatestSync(null);
            return;
        }

        if (!isReady || sync) {
            return;
        }

        const isMissingEmail = !profile && !user.email;

        if (isMissingEmail) {
            setLatestSync({user, status: "missing-email"});
            return;
        }

        // StrictMode can run this twice, so check for a running write again.
        const task = getAccountTask(user.uid) ?? startNeededTask(user, profile);

        if (!task) {
            return;
        }

        setLatestSync({user, task, status: "pending"});
        task.promise.then((succeeded) => {
            setLatestSync((current) => {
                const isOlderAttempt = current?.user !== user || current.task !== task;

                if (isOlderAttempt) {
                    return current;
                }

                return {...current, status: succeeded ? "success" : "failed"};
            });
        });
    }, [user, isReady, profile, sync]);

    const markSync = (changes) => setLatestSync((current) => (current ? {...current, ...changes} : current));

    const retryIfFailed = () => setLatestSync((current) => {
        const hasFailed = ["failed", "missing-email"].includes(current?.status);

        return hasFailed ? null : current;
    });

    return {
        sync,
        pendingTask,
        retryIfFailed,
        dismissError: () => markSync({isDismissed: true}),
        continueAnyway: () => markSync({isContinued: true}),
    };
};

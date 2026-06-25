import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type {ReactNode} from 'react';

import {useAuth} from './AuthContext';
import {
  changeTaskStatus,
  createTask,
  removeTask,
  subscribeToTasks,
  updateExistingTask,
} from '../services/taskService';
import type {NewTask, Task} from '../types/Task';

interface TaskContextValue {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  addTask: (task: NewTask) => void;
  updateTask: (
    id: string,
    updatedTask: Partial<Task>,
  ) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  retryTasks: () => void;
}

interface TaskProviderProps {
  children: ReactNode;
}

const TaskContext = createContext<
  TaskContextValue | undefined
>(undefined);

export function TaskProvider({
  children,
}: TaskProviderProps): React.JSX.Element {
  const {user} = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] =
    useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (user === null) {
      setTasks([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToTasks(
      user.uid,
      receivedTasks => {
        setTasks(receivedTasks);
        setLoading(false);
        setError(null);
      },
      message => {
        setLoading(false);
        setError(message);
      },
    );

    return unsubscribe;
  }, [user, refreshKey]);

  const retryTasks = (): void => {
    setError(null);
    setLoading(true);
    setRefreshKey(current => current + 1);
  };

  const addTask = (task: NewTask): void => {
    if (user === null) {
      setError('Please sign in before adding a task.');
      return;
    }

    setError(null);

    void createTask(user.uid, task).catch(
      caughtError => {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to add the task.';

        setError(message);
      },
    );
  };

  const updateTask = (
    id: string,
    updatedTask: Partial<Task>,
  ): void => {
    if (user === null) {
      setError('Please sign in before updating a task.');
      return;
    }

    setError(null);

    void updateExistingTask(
      user.uid,
      id,
      updatedTask,
    ).catch(caughtError => {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to update the task.';

      setError(message);
    });
  };

  const deleteTask = (id: string): void => {
    if (user === null) {
      setError('Please sign in before deleting a task.');
      return;
    }

    setError(null);

    void removeTask(user.uid, id).catch(
      caughtError => {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to delete the task.';

        setError(message);
      },
    );
  };

  const toggleTaskStatus = (id: string): void => {
    if (user === null) {
      setError(
        'Please sign in before changing a task.',
      );
      return;
    }

    const selectedTask = tasks.find(
      task => task.id === id,
    );

    if (selectedTask === undefined) {
      setError('Task not found.');
      return;
    }

    const nextStatus: Task['status'] =
      selectedTask.status === 'Completed'
        ? 'Pending'
        : 'Completed';

    setError(null);

    void changeTaskStatus(
      user.uid,
      id,
      nextStatus,
    ).catch(caughtError => {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to change the task status.';

      setError(message);
    });
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        retryTasks,
      }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext);

  if (context === undefined) {
    throw new Error(
      'useTasks must be used inside TaskProvider.',
    );
  }

  return context;
}

import React, {
  createContext,
  ReactNode,
  useContext,
  useState,
} from 'react';

import {NewTask, Task} from '../types/Task';

interface TaskContextValue {
  tasks: Task[];
  addTask: (task: NewTask) => void;
  updateTask: (id: string, updatedTask: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
}

interface TaskProviderProps {
  children: ReactNode;
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

export function TaskProvider({
  children,
}: TaskProviderProps): React.JSX.Element {
  const [tasks, setTasks] = useState<Task[]>([]);

  const addTask = (task: NewTask): void => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    setTasks(currentTasks => [newTask, ...currentTasks]);
  };

  const updateTask = (
    id: string,
    updatedTask: Partial<Task>,
  ): void => {
    setTasks(currentTasks =>
      currentTasks.map(task =>
        task.id === id
          ? {
              ...task,
              ...updatedTask,
            }
          : task,
      ),
    );
  };

  const deleteTask = (id: string): void => {
    setTasks(currentTasks =>
      currentTasks.filter(task => task.id !== id),
    );
  };

  const toggleTaskStatus = (id: string): void => {
    setTasks(currentTasks =>
      currentTasks.map(task =>
        task.id === id
          ? {
              ...task,
              status:
                task.status === 'Completed'
                  ? 'Pending'
                  : 'Completed',
            }
          : task,
      ),
    );
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
      }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error('useTasks must be used inside TaskProvider');
  }

  return context;
}
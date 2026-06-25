import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore';

import type {NewTask, Task} from '../types/Task';

type TasksListener = (tasks: Task[]) => void;
type TaskErrorListener = (message: string) => void;

function getTasksCollection(userId: string) {
  return collection(
    getFirestore(),
    `users/${userId}/tasks`,
  );
}

function getTaskDocument(
  userId: string,
  taskId: string,
) {
  return doc(
    getFirestore(),
    `users/${userId}/tasks/${taskId}`,
  );
}

function convertCreatedAt(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }

  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (
      value as {
        toDate?: unknown;
      }
    ).toDate === 'function'
  ) {
    return (
      value as {
        toDate: () => Date;
      }
    )
      .toDate()
      .toISOString();
  }

  return new Date().toISOString();
}

export function subscribeToTasks(
  userId: string,
  onTasksChanged: TasksListener,
  onError: TaskErrorListener,
): () => void {
  const tasksQuery = query(
    getTasksCollection(userId),
    orderBy('createdAt', 'desc'),
  );

  return onSnapshot(
    tasksQuery,
    snapshot => {
      const tasks = snapshot.docs.map(taskDocument => {
        const data = taskDocument.data();

        return {
          id: taskDocument.id,
          title:
            typeof data.title === 'string'
              ? data.title
              : '',
          description:
            typeof data.description === 'string'
              ? data.description
              : '',
          category:
            typeof data.category === 'string'
              ? data.category
              : '',
          priority:
            data.priority === 'High' ||
            data.priority === 'Medium' ||
            data.priority === 'Low'
              ? data.priority
              : 'Low',
          dueDate:
            typeof data.dueDate === 'string'
              ? data.dueDate
              : '',
          status:
            data.status === 'Completed'
              ? 'Completed'
              : 'Pending',
          createdAt: convertCreatedAt(
            data.createdAt,
          ),
        } satisfies Task;
      });

      onTasksChanged(tasks);
    },
    caughtError => {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to load tasks.';

      onError(message);
    },
  );
}

export async function createTask(
  userId: string,
  task: NewTask,
): Promise<void> {
  const taskReference = doc(
    getTasksCollection(userId),
  );

  await setDoc(taskReference, {
    id: taskReference.id,
    userId,
    title: task.title.trim(),
    description: task.description.trim(),
    category: task.category.trim(),
    priority: task.priority,
    dueDate: task.dueDate,
    status: 'Pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateExistingTask(
  userId: string,
  taskId: string,
  updatedTask: Partial<Task>,
): Promise<void> {
  const {
    id: ignoredId,
    createdAt: ignoredCreatedAt,
    ...allowedUpdates
  } = updatedTask;

  void ignoredId;
  void ignoredCreatedAt;

  const cleanedUpdates = Object.fromEntries(
    Object.entries(allowedUpdates).filter(
      ([, value]) => value !== undefined,
    ),
  );

  await updateDoc(
    getTaskDocument(userId, taskId),
    {
      ...cleanedUpdates,
      updatedAt: serverTimestamp(),
    },
  );
}

export async function removeTask(
  userId: string,
  taskId: string,
): Promise<void> {
  await deleteDoc(
    getTaskDocument(userId, taskId),
  );
}

export async function changeTaskStatus(
  userId: string,
  taskId: string,
  status: Task['status'],
): Promise<void> {
  await updateDoc(
    getTaskDocument(userId, taskId),
    {
      status,
      updatedAt: serverTimestamp(),
    },
  );
}

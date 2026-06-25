import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from '@react-native-firebase/auth';

export async function registerUser(
  fullName: string,
  email: string,
  password: string,
): Promise<void> {
  const credential = await createUserWithEmailAndPassword(
    getAuth(),
    email.trim(),
    password,
  );

  await updateProfile(credential.user, {
    displayName: fullName.trim(),
  });
}

export async function loginUser(
  email: string,
  password: string,
): Promise<void> {
  await signInWithEmailAndPassword(
    getAuth(),
    email.trim(),
    password,
  );
}

export async function logoutUser(): Promise<void> {
  await signOut(getAuth());
}
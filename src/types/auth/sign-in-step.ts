export type SignInStep =
  | { step: "identifier"; error: string }
  | { step: "password"; username: string }
  | { step: "code"; email: string; municipal: boolean };

export type HeadersLike = Pick<Headers, "get">;

export type SessionContext = {
  agent: string | null;
  ip: string | null;
  location: string | null;
};

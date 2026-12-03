export class OfferMutationError extends Error {
  constructor(
    public readonly code:
      | "staleOffer"
      | "editArchivedOffer"
      | "publishArchivedOffer",
    message: string,
  ) {
    super(message);
  }
}

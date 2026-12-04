export class OfferMutationError extends Error {
  constructor(
    public readonly code:
      | "staleOffer"
      | "editArchivedOffer"
      | "publishArchivedOffer"
      | "promotionUnavailable"
      | "proposalAlreadyPromoted",
    message: string = code,
  ) {
    super(message);
  }
}

export interface VoteToCount {
  user_id: string
  final_score: number | null
}

// A zero from someone who was not at the event is not a real vote (members used
// to leave one to say "I wasn't there"). It stays in the DB and in the event's
// list of votes, but must not affect averages or rankings.
export function isCountedVote<T extends VoteToCount>(
  vote: T,
  attendees: { user_id: string }[] | null | undefined
): vote is T & { final_score: number } {
  if (vote.final_score === null) return false
  if (vote.final_score !== 0) return true
  return (attendees ?? []).some((attendee) => attendee.user_id === vote.user_id)
}

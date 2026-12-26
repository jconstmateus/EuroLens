// The rate of one currency on one date, next to the rate of the previous published day.
// 1 euro = Value units of the currency.
// PreviousValue and ChangePct are null when there is no previous rate to compare with.
public record DailyRate(DateOnly Date, string Code, decimal Value, decimal? PreviousValue, decimal? ChangePct);

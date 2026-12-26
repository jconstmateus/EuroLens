// The latest rate of one currency, next to the rate of the previous published day.
// 1 euro = Value units of the currency.
// PreviousValue and ChangePct are null when the currency has no rate on the previous day.
public record LatestRate(DateOnly Date, string Code, decimal Value, decimal? PreviousValue, decimal? ChangePct);

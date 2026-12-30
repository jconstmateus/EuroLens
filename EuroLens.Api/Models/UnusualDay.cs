// A day when a currency moved far more than usual.
// ChangePct is the change (%) of the euro since the previous published day;
// TimesNormal is how many times bigger it was than a typical day of that currency.
public record UnusualDay(DateOnly Date, string Code, decimal ChangePct, decimal TimesNormal);
